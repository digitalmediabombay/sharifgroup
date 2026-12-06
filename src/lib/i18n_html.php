<?php
/**
 * Shared depth-aware HTML data-i18n extractor & SSR replacement engine.
 * Avoids regex non-greedy truncation on nested same-name tags (e.g. <span>...<span>)
 * and preserves child icons, links, styled hero-glow spans, and required asterisks.
 */

function sg_i18n_get_nested(array $data, string $dottedKey): ?string {
    $cur = $data;
    foreach (explode('.', $dottedKey) as $part) {
        if (is_array($cur) && array_key_exists($part, $cur)) {
            $cur = $cur[$part];
        } else {
            return null;
        }
    }
    return is_string($cur) ? $cur : null;
}

/**
 * Find the matching closing </$tag> offset from $startPos respecting nesting depth.
 * Returns [$closeStart, $closeEnd] or null if unbalanced.
 */
function sg_i18n_find_close_tag(string $html, string $tag, int $startPos): ?array {
    $pattern = '/<\/?' . preg_quote($tag, '/') . '\b[^>]*>/i';
    if (!preg_match_all($pattern, $html, $matches, PREG_OFFSET_CAPTURE, $startPos)) {
        return null;
    }
    $depth = 1;
    foreach ($matches[0] as $hit) {
        $tok = $hit[0];
        $pos = $hit[1];
        if (isset($tok[1]) && $tok[1] === '/') {
            $depth--;
            if ($depth === 0) {
                return [$pos, $pos + strlen($tok)];
            }
        } else {
            // Ignore self-closing tags like <span ... /> if any
            if (substr(rtrim($tok), -2) !== '/>') {
                $depth++;
            }
        }
    }
    return null;
}

/**
 * Extract ordered unique [data-i18n] keys => clean plain-text values from HTML.
 */
function sg_i18n_extract_keys(string $html): array {
    $keys = [];
    $len = strlen($html);
    $cursor = 0;

    while ($cursor < $len && preg_match('/<([a-zA-Z0-9]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>/s', $html, $m, PREG_OFFSET_CAPTURE, $cursor)) {
        $openTag  = $m[0][0];
        $tag      = $m[1][0];
        $key      = trim($m[2][0]);
        $innerPos = $m[0][1] + strlen($openTag);
        $cursor   = $innerPos;

        if ($key === '' || isset($keys[$key]) || substr(rtrim($openTag), -2) === '/>') {
            continue;
        }
        $close = sg_i18n_find_close_tag($html, $tag, $innerPos);
        if ($close === null) {
            continue;
        }
        $inner = substr($html, $innerPos, $close[0] - $innerPos);
        // Strip required-field red asterisk span so admin edits pure label text cleanly
        $innerClean = preg_replace('/<span[^>]*class="[^"]*text-red-500[^"]*"[^>]*>\s*\*\s*<\/span>\s*$/s', '', $inner);
        $text = strip_tags($innerClean);
        $text = html_entity_decode($text, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\s+/u', ' ', $text));
        $keys[$key] = $text;
    }

    return $keys;
}

/**
 * Render an overridden/localized value inside an element's existing inner markup,
 * preserving icons, single wrapping <a>/<span> containers, <br> line breaks, and *.
 */
function sg_i18n_replace_inner(string $inner, string $val, bool $hasOverride): ?string {
    $suffix = '';
    $workInner = $inner;
    if (preg_match('/(<span[^>]*class="[^"]*text-red-500[^"]*"[^>]*>\s*\*\s*<\/span>)\s*$/s', $inner, $sm, PREG_OFFSET_CAPTURE)) {
        $suffix = ' ' . $sm[1][0];
        $workInner = substr($inner, 0, $sm[1][1]);
        $val = preg_replace('/\s*\*\s*$/u', '', $val);
    }

    $escaped = htmlspecialchars($val, ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8');
    if (strpos($val, "\n") !== false && preg_match('/<br\s*\/?>/i', $workInner)) {
        $escaped = nl2br($escaped, false);
    }

    // Single wrapping <a> link (e.g. blog/article card heading)
    if (preg_match('/^(\s*<a\b[^>]*>)(.*?)(<\/a>\s*)$/is', $workInner, $am) && strpos($am[2], '<') === false) {
        return $am[1] . $escaped . $am[3] . $suffix;
    }

    // Single wrapping <span> (e.g. .hero-glow or typography span)
    if (preg_match('/^(\s*<span\b[^>]*>)(.*?)(<\/span>\s*)$/is', $workInner, $spm) && strpos($spm[2], '<') === false) {
        return $spm[1] . $escaped . $spm[3] . $suffix;
    }

    // Leading <i> or <svg> icon followed by plain text
    if (preg_match('/^(\s*(?:<i\b[^>]*>.*?<\/i>|<svg\b[^>]*>.*?<\/svg>)\s*)(.*)$/is', $workInner, $im) && strpos($im[2], '<') === false) {
        return $im[1] . $escaped . $suffix;
    }

    // Preserve structured non-overridden rich markup unless overridden explicitly
    if (!$hasOverride && $suffix === '' && strpos($workInner, '<') !== false && strpos($workInner, '>') !== false) {
        return null;
    }

    return $escaped . $suffix;
}

/**
 * Apply SSR replacements for [data-i18n-placeholder] and [data-i18n-label] attributes.
 */
function sg_i18n_apply_attrs(string $html, array $localeData, array $overrides, bool $applyBase = false): string {
    if (!$applyBase && empty($overrides)) {
        return $html;
    }

    $attrMap = [
        'data-i18n-placeholder' => 'placeholder',
        'data-i18n-label'       => 'label',
    ];

    foreach ($attrMap as $dataAttr => $targetAttr) {
        $html = preg_replace_callback(
            '/<([a-zA-Z0-9]+)\b[^>]*\b' . preg_quote($dataAttr, '/') . '="([^"]+)"[^>]*>/s',
            function ($m) use ($localeData, $overrides, $applyBase, $targetAttr) {
                $openTag = $m[0];
                $key = $m[2];
                $hasOverride = array_key_exists($key, $overrides) && trim((string)$overrides[$key]) !== '';
                if (!$hasOverride && !$applyBase) {
                    return $openTag;
                }
                $val = $hasOverride ? (string)$overrides[$key] : sg_i18n_get_nested($localeData, $key);
                if ($val === null || trim($val) === '') {
                    return $openTag;
                }
                $escaped = htmlspecialchars($val, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                $safeAttr = str_replace(['\\', '$'], ['\\\\', '\\$'], $escaped);
                $targetPat = '/(?<![a-zA-Z0-9_-])' . preg_quote($targetAttr, '/') . '="[^"]*"/s';
                if (preg_match($targetPat, $openTag)) {
                    return preg_replace(
                        $targetPat,
                        $targetAttr . '="' . $safeAttr . '"',
                        $openTag,
                        1
                    );
                }
                return preg_replace('/\s*(\/?>)$/', ' ' . $targetAttr . '="' . $safeAttr . '"$1', $openTag, 1);
            },
            $html
        );
    }

    return $html;
}

/**
 * Depth-aware SSR replacement for [data-i18n] and [data-i18n-html] elements across full HTML documents.
 */
function sg_i18n_apply(string $html, array $localeData, array $overrides, bool $applyBase = false, bool $applyAttrs = true): string {
    if (!$applyBase && empty($overrides)) {
        return $html;
    }

    if ($applyAttrs) {
        $html = sg_i18n_apply_attrs($html, $localeData, $overrides, $applyBase);
    }

    $len = strlen($html);
    $out = '';
    $cursor = 0;

    while ($cursor < $len && preg_match('/<([a-zA-Z0-9]+)\b[^>]*\b(data-i18n(?:-html)?)="([^"]+)"[^>]*>/s', $html, $m, PREG_OFFSET_CAPTURE, $cursor)) {
        $openTag  = $m[0][0];
        $openPos  = $m[0][1];
        $tag      = $m[1][0];
        $attrName = $m[2][0];
        $key      = $m[3][0];
        $innerPos = $openPos + strlen($openTag);

        $out .= substr($html, $cursor, $openPos - $cursor);

        if (substr(rtrim($openTag), -2) === '/>') {
            $out .= $openTag;
            $cursor = $innerPos;
            continue;
        }

        $close = sg_i18n_find_close_tag($html, $tag, $innerPos);
        if ($close === null) {
            $out .= $openTag;
            $cursor = $innerPos;
            continue;
        }

        [$closeStart, $closeEnd] = $close;
        $closeTag = substr($html, $closeStart, $closeEnd - $closeStart);
        $inner    = substr($html, $innerPos, $closeStart - $innerPos);

        $hasOverride = array_key_exists($key, $overrides) && trim((string)$overrides[$key]) !== '';

        // If same key appears on an inner element, defer replacement to the innermost element
        if (preg_match('/\bdata-i18n(?:-html)?="' . preg_quote($key, '/') . '"/', $inner)) {
            $out .= $openTag . sg_i18n_apply($inner, $localeData, $overrides, $applyBase, false) . $closeTag;
            $cursor = $closeEnd;
            continue;
        }

        if (!$hasOverride && !$applyBase) {
            $out .= $openTag . sg_i18n_apply($inner, $localeData, $overrides, $applyBase, false) . $closeTag;
            $cursor = $closeEnd;
            continue;
        }

        $val = $hasOverride ? (string)$overrides[$key] : sg_i18n_get_nested($localeData, $key);
        if ($val === null || trim($val) === '') {
            $out .= $openTag . sg_i18n_apply($inner, $localeData, $overrides, $applyBase, false) . $closeTag;
            $cursor = $closeEnd;
            continue;
        }

        if ($attrName === 'data-i18n-html') {
            $out .= $openTag . $val . $closeTag;
        } else {
            $replaced = sg_i18n_replace_inner($inner, $val, $hasOverride);
            if ($replaced === null) {
                $out .= $openTag . sg_i18n_apply($inner, $localeData, $overrides, $applyBase, false) . $closeTag;
            } else {
                $out .= $openTag . $replaced . $closeTag;
            }
        }
        $cursor = $closeEnd;
    }

    if ($cursor < $len) {
        $out .= substr($html, $cursor);
    }

    return $out;
}
