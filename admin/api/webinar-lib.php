<?php
/**
 * Sharif Group CMS - Shared Webinar Series, Multilingual Storage & Publishing Helpers
 *
 * Centralizes normalization, validation, draft persistence, rollback snapshots,
 * HTML shell generation, and atomic publishing across all Webinar CRM endpoints.
 */

require_once __DIR__ . '/db.php';

if (!defined('SG_WEB_LANGS')) {
    define('SG_WEB_LANGS', ['en', 'ar', 'fa', 'zh']);
}

if (!function_exists('sgWebRootDir')) {
    function sgWebRootDir(): string {
        $real = realpath(dirname(__DIR__, 2));
        return $real ? rtrim(str_replace('\\', '/', $real), '/') : rtrim(str_replace('\\', '/', dirname(__DIR__, 2)), '/');
    }
}

if (!function_exists('sgWebReadJsonFile')) {
    function sgWebReadJsonFile(string $path, $default = null) {
        if (!file_exists($path)) return $default;
        $raw = @file_get_contents($path);
        if ($raw === false || $raw === '') return $default;
        if (substr($raw, 0, 3) === "\xEF\xBB\xBF") {
            $raw = substr($raw, 3);
        }
        $dec = json_decode($raw, true);
        return (json_last_error() === JSON_ERROR_NONE) ? $dec : $default;
    }
}

if (!function_exists('sgWebWriteJsonFile')) {
    function sgWebWriteJsonFile(string $path, $data): bool {
        $dir = dirname($path);
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }
        $encoded = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($encoded === false) return false;
        return @file_put_contents($path, $encoded, LOCK_EX) !== false;
    }
}

if (!function_exists('sgWebSlugify')) {
    function sgWebSlugify(string $raw, string $fallback = ''): string {
        $s = strtolower(trim($raw));
        $s = preg_replace('/[^a-z0-9-]+/', '-', $s);
        $s = preg_replace('/-+/', '-', $s);
        $s = trim($s, '-');
        return $s !== '' ? $s : $fallback;
    }
}

if (!function_exists('sgWebDefaultSpeakers')) {
    function sgWebDefaultSpeakers(string $lang = 'en'): array {
        $map = [
            'en' => [
                [
                    'name'        => 'Mohammad Borsalani',
                    'title'       => 'Senior Consultant, Caribbean Citizenship Programs',
                    'affiliation' => 'Sharif Group Dubai',
                ],
                [
                    'name'        => 'Mehdi Yarahmadi',
                    'title'       => 'Dominica Passport Program Specialist',
                    'affiliation' => 'Sharif Group Dubai',
                ],
            ],
            'fa' => [
                [
                    'name'        => 'محمد برسلانی',
                    'title'       => 'مشاور ارشد برنامه‌های شهروندی حوزه کارائیب',
                    'affiliation' => 'شریف گروپ دبی',
                ],
                [
                    'name'        => 'مهدی یاراحمدی',
                    'title'       => 'کارشناس برنامه پاسپورت دومینیکا',
                    'affiliation' => 'شریف گروپ دبی',
                ],
            ],
            'ar' => [
                [
                    'name'        => 'محمد برسلاني',
                    'title'       => 'مستشار أول لبرامج الجنسية في دول الكاريبي',
                    'affiliation' => 'شريف جروب دبي',
                ],
                [
                    'name'        => 'مهدي يار أحمدي',
                    'title'       => 'خبير برنامج جواز سفر دومينيكا',
                    'affiliation' => 'شريف جروب دبي',
                ],
            ],
            'zh' => [
                [
                    'name'        => '穆罕默德·巴尔塞拉尼 (Mohammad Borsalani)',
                    'title'       => '加勒比公民身份项目资深顾问',
                    'affiliation' => '迪拜谢里夫集团',
                ],
                [
                    'name'        => '迈赫迪·亚拉赫马迪 (Mehdi Yarahmadi)',
                    'title'       => '多米尼克护照项目专家',
                    'affiliation' => '迪拜谢里夫集团',
                ],
            ],
        ];
        return $map[$lang] ?? $map['en'];
    }
}

if (!function_exists('sgWebSanitizeSpeakers')) {
    function sgWebSanitizeSpeakers($rawList): array {
        if (!is_array($rawList)) return [];
        $out = [];
        foreach ($rawList as $sp) {
            if (!is_array($sp)) continue;
            $name  = trim((string)($sp['name'] ?? ''));
            $title = trim((string)($sp['title'] ?? ($sp['role'] ?? '')));
            $affil = trim((string)($sp['affiliation'] ?? ''));
            $note  = trim((string)($sp['note'] ?? ''));
            if ($name === '' && $title === '' && $affil === '') continue;
            $item = [
                'name'        => $name,
                'title'       => $title,
                'affiliation' => $affil,
            ];
            if ($note !== '') $item['note'] = $note;
            $out[] = $item;
        }
        return $out;
    }
}

if (!function_exists('sgWebSanitizeStringList')) {
    function sgWebSanitizeStringList($raw): array {
        if (is_string($raw)) {
            $lines = preg_split("/\r\n|\n|\r/", $raw);
            return array_values(array_filter(array_map('trim', (array)$lines), static function ($v) {
                return $v !== '';
            }));
        }
        if (!is_array($raw)) return [];
        $out = [];
        foreach ($raw as $v) {
            if (!is_string($v) && !is_numeric($v)) continue;
            $t = trim((string)$v);
            if ($t !== '') $out[] = $t;
        }
        return $out;
    }
}

if (!function_exists('sgWebSanitizeAgenda')) {
    function sgWebSanitizeAgenda($raw): array {
        if (!is_array($raw)) return [];
        $out = [];
        foreach ($raw as $row) {
            if (!is_array($row)) continue;
            $time  = trim((string)($row['time'] ?? ($row['t'] ?? '')));
            $topic = trim((string)($row['topic'] ?? ($row['l'] ?? '')));
            $spk   = trim((string)($row['speaker'] ?? ''));
            if ($time === '' && $topic === '') continue;
            $item = [
                'time'  => $time,
                'topic' => $topic,
            ];
            if ($spk !== '') $item['speaker'] = $spk;
            $out[] = $item;
        }
        return $out;
    }
}

if (!function_exists('sgWebSanitizeLocaleBlock')) {
    function sgWebSanitizeLocaleBlock($raw): array {
        $raw = is_array($raw) ? $raw : [];
        return [
            'title'      => trim((string)($raw['title'] ?? '')),
            'excerpt'    => trim((string)($raw['excerpt'] ?? '')),
            'series_tag' => trim((string)($raw['series_tag'] ?? '')),
            'body'       => sgWebSanitizeStringList($raw['body'] ?? []),
            'outcomes'   => sgWebSanitizeStringList($raw['outcomes'] ?? []),
            'agenda'     => sgWebSanitizeAgenda($raw['agenda'] ?? []),
            'speakers'   => sgWebSanitizeSpeakers($raw['speakers'] ?? []),
        ];
    }
}

if (!function_exists('sgWebSanitizeSeriesMeta')) {
    function sgWebSanitizeSeriesMeta($raw, string $fallbackSeriesId = ''): array {
        $raw = is_array($raw) ? $raw : [];
        $keys = [
            'eyebrow', 'hero_title', 'hero_sub', 'lede',
            'series_tag', 'up_title', 'series_title', 'series_text', 'series_prompt',
            'cta_badge', 'cta_title', 'cta_text', 'cta_btn'
        ];
        $srcLocales = isset($raw['locales']) && is_array($raw['locales']) ? $raw['locales'] : $raw;
        $locales = [];
        foreach (SG_WEB_LANGS as $lg) {
            $block = isset($srcLocales[$lg]) && is_array($srcLocales[$lg]) ? $srcLocales[$lg] : [];
            $clean = [];
            foreach ($keys as $k) {
                $val = trim((string)($block[$k] ?? ''));
                if ($val !== '') {
                    $clean[$k] = $val;
                }
            }
            $locales[$lg] = $clean;
        }
        $seriesId = trim((string)($raw['series_id'] ?? ($raw['series'] ?? $fallbackSeriesId)));
        return [
            'series_id'   => $seriesId,
            'series_name' => trim((string)($raw['series_name'] ?? '')),
            'category'    => trim((string)($raw['category'] ?? '')),
            'subcategory' => trim((string)($raw['subcategory'] ?? '')),
            'locales'     => $locales,
        ];
    }
}

if (!function_exists('sgWebDefaultDominicaMeta')) {
    /**
     * Baseline live Events header copy for legacy dominica-pilot so CRM opens pre-populated.
     */
    function sgWebDefaultDominicaMeta(): array {
        return [
            'series_id'   => 'dominica-pilot',
            'series_name' => 'Dominica Pilot Series',
            'category'    => 'Citizenship',
            'subcategory' => 'dominica',
            'locales'     => [
                'en' => [
                    'eyebrow'       => 'Live Sessions & Insights',
                    'hero_title'    => 'Events',
                    'hero_sub'      => 'Sharif Group Dubai • Live Online Webinars • Free Specialist Q&A',
                    'lede'          => 'Free, live online sessions where our specialists explain citizenship and residency pathways clearly — and answer your questions. Join directly from your phone or computer with no app required and full privacy.',
                    'series_tag'    => 'Series 01 · Dominica',
                    'up_title'      => 'Upcoming <em>Sessions</em>',
                    'series_title'  => 'Dominica Pilot Series',
                    'series_text'   => 'Three sessions, two weeks apart — from the basics to documents and your own questions. Every session is free and in Persian.',
                    'series_prompt' => 'Hover or tap any session below to see full details.',
                    'cta_badge'     => 'PRIVATE 1-ON-1 ADVISORY',
                    'cta_title'     => 'Prefer a private conversation?',
                    'cta_text'      => 'Book a confidential consultation with our team in Business Bay, Dubai — in person, by phone or online. Our advisors will review your goals and recommend the best citizenship or residency option for your family.',
                    'cta_btn'       => 'Book Consultation',
                ],
                'ar' => [
                    'eyebrow'       => 'جلسات مباشرة ورؤى',
                    'hero_title'    => 'الفعاليات',
                    'hero_sub'      => 'مجموعة شريف دبي • ندوات مباشرة عبر الإنترنت • أسئلة وأجوبة مجانية مع الخبراء',
                    'lede'          => 'جلسات مباشرة ومجانية عبر الإنترنت يشرح فيها خبراؤنا مسارات الجنسية والإقامة بوضوح ويجيبون عن أسئلتكم — مباشرة من هاتفك أو حاسوبك دون الحاجة لتطبيق وبخصوصية تامة.',
                    'series_tag'    => 'السلسلة 01 · دومينيكا',
                    'up_title'      => 'الجلسات <em>القادمة</em>',
                    'series_title'  => 'السلسلة التجريبية لدومينيكا',
                    'series_text'   => 'ثلاث جلسات بفاصل أسبوعين — من الأساسيات إلى المستندات وأسئلتكم الخاصة. جميع الجلسات مجانية وباللغة الفارسية.',
                    'series_prompt' => 'مرّر المؤشر أو اضغط على أي جلسة أدناه لعرض التفاصيل الكاملة.',
                    'cta_badge'     => 'استشارة خاصة فردية',
                    'cta_title'     => 'تفضّل محادثة خاصة؟',
                    'cta_text'      => 'احجز استشارة سرية مع فريقنا في الخليج التجاري بدبي — حضورياً أو هاتفياً أو عبر الإنترنت، وسيناقش مستشارونا أهدافكم لترشيح أفضل خيار لأسرتكم.',
                    'cta_btn'       => 'حجز استشارة',
                ],
                'fa' => [
                    'eyebrow'       => 'جلسه‌های زنده و دانستنی‌ها',
                    'hero_title'    => 'رویدادها',
                    'hero_sub'      => 'شریف گروپ دبی • وبینارهای زنده آنلاین • پرسش و پاسخ رایگان با کارشناسان',
                    'lede'          => 'جلسه‌های آنلاین، زنده و رایگان که در آن کارشناسان ما مسیرهای شهروندی و اقامت را روشن توضیح می‌دهند و به پرسش‌های شما پاسخ می‌دهند — بدون نیاز به نصب برنامه و با حفظ کامل حریم خصوصی.',
                    'series_tag'    => 'مجموعه ۰۱ · دومینیکا',
                    'up_title'      => 'جلسه‌های <em>پیش رو</em>',
                    'series_title'  => 'مجموعه آزمایشی دومینیکا',
                    'series_text'   => 'سه جلسه با فاصله دو هفته — از آشنایی کلی تا مدارک و پرسش‌های خود شما. همه جلسه‌ها رایگان و به زبان فارسی است.',
                    'series_prompt' => 'برای مشاهده جزئیات کامل، نشانگر را روی هر جلسه ببرید یا لمس کنید.',
                    'cta_badge'     => 'مشاوره خصوصی یک‌به‌یک',
                    'cta_title'     => 'گفت‌وگوی خصوصی را ترجیح می‌دهید؟',
                    'cta_text'      => 'یک مشاوره محرمانه با تیم ما در بیزنس بی دبی رزرو کنید — حضوری، تلفنی یا آنلاین تا بهترین مسیر شهروندی یا اقامت را برای خانواده شما بررسی کنیم.',
                    'cta_btn'       => 'رزرو مشاوره',
                ],
                'zh' => [
                    'eyebrow'       => '直播讲座与洞察',
                    'hero_title'    => '活动',
                    'hero_sub'      => '迪拜谢里夫集团 • 在线实时讲座 • 专家免费现场答疑',
                    'lede'          => '免费在线直播讲座：我们的专家清晰讲解入籍与居留路径，并现场解答您的问题——通过手机或电脑浏览器即可直接参加，无需安装任何应用，全程严格保密。',
                    'series_tag'    => '系列 01 · 多米尼克',
                    'up_title'      => '即将<em>开讲</em>',
                    'series_title'  => '多米尼克试点系列',
                    'series_text'   => '共三场，每两周一场——从基础知识到申请材料，再到您的个人问题。全部免费，以波斯语进行。',
                    'series_prompt' => '将鼠标悬停或点击下方任意场次即可查看完整详情。',
                    'cta_badge'     => '一对一私密顾问咨询',
                    'cta_title'     => '更希望私下沟通？',
                    'cta_text'      => '预约与我们迪拜商业湾团队的保密咨询——到访、电话或线上均可。我们的顾问将全面评估您的目标，为您推荐最适合的方案。',
                    'cta_btn'       => '预约咨询',
                ],
            ],
        ];
    }
}

if (!function_exists('sgWebNormalizeSession')) {
    /**
     * Normalizes a webinar session preserving separate EN/AR/FA/ZH editorial blocks
     * and single-source shared schedule/join/lifecycle controls.
     */
    function sgWebNormalizeSession($raw, int $index = 0): array {
        $raw = is_array($raw) ? $raw : [];
        $sNo = (int)($raw['session_no'] ?? ($index + 1));
        if ($sNo < 1) $sNo = $index + 1;

        $validStatuses = ['upcoming', 'live', 'ended', 'postponed', 'cancelled'];
        $status = strtolower(trim((string)($raw['event_status'] ?? 'upcoming')));
        if (!in_array($status, $validStatuses, true)) $status = 'upcoming';

        $vis = strtolower(trim((string)($raw['join_visibility'] ?? ($sNo === 1 ? 'public' : 'registrants'))));
        if (!in_array($vis, ['public', 'registrants'], true)) $vis = 'registrants';

        $regOpen = !empty($raw['registration_open']);
        $regStatus = strtolower(trim((string)($raw['reg_status'] ?? ($regOpen ? 'open' : ($status === 'ended' ? 'closed' : 'soon')))));
        if (!in_array($regStatus, ['open', 'closed', 'soon'], true)) {
            $regStatus = $regOpen ? 'open' : 'soon';
        }
        if (in_array($status, ['ended', 'cancelled', 'postponed'], true)) {
            $regOpen = false;
            $regStatus = 'closed';
        }

        $startUtc = trim((string)($raw['start_utc'] ?? ''));
        if ($startUtc !== '') {
            $ts = strtotime($startUtc);
            if ($ts !== false) {
                $startUtc = gmdate('Y-m-d\TH:i:s\Z', $ts);
            }
        }
        if ($startUtc === '') {
            $startUtc = gmdate('Y-m-d\TH:i:s\Z', time() + 86400 * (7 * $sNo));
        }

        $idDefault = 'WEB' . str_pad((string)$sNo, 2, '0', STR_PAD_LEFT);
        $sId = trim((string)($raw['id'] ?? $idDefault)) ?: $idDefault;
        $seriesId = trim((string)($raw['series'] ?? 'dominica-pilot')) ?: 'dominica-pilot';
        $slug = sgWebSlugify((string)($raw['slug'] ?? ''), 'session-' . $sNo);

        $srcLocales = isset($raw['locales']) && is_array($raw['locales']) ? $raw['locales'] : $raw;
        $rootSpeakers = sgWebSanitizeSpeakers($raw['speakers'] ?? []);

        $out = [
            'id'                    => $sId,
            'slug'                  => $slug,
            'series'                => $seriesId,
            'session_no'            => $sNo,
            'category'              => trim((string)($raw['category'] ?? 'Citizenship')) ?: 'Citizenship',
            'subcategory'           => trim((string)($raw['subcategory'] ?? 'dominica')) ?: 'dominica',
            'start_utc'             => $startUtc,
            'date_confirmed'        => isset($raw['date_confirmed']) ? (bool)$raw['date_confirmed'] : true,
            'duration_min'          => max(10, (int)($raw['duration_min'] ?? 65)),
            'room_opens_min_before' => max(0, (int)($raw['room_opens_min_before'] ?? 10)),
            'event_status'          => $status,
            'registration_open'     => $regOpen,
            'reg_status'            => $regStatus,
            'capacity'              => max(1, (int)($raw['capacity'] ?? 100)),
            'join_visibility'       => $vis,
            'join_url'              => ($status === 'ended' || $status === 'cancelled') ? '' : trim((string)($raw['join_url'] ?? '')),
            'language_code'         => trim((string)($raw['language_code'] ?? 'fa')) ?: 'fa',
            'utm_campaign'          => trim((string)($raw['utm_campaign'] ?? $seriesId)) ?: $seriesId,
            'series_tag'            => trim((string)($raw['series_tag'] ?? '')),
            'image'                 => trim((string)($raw['image'] ?? '')),
            'speakers'              => $rootSpeakers,
        ];

        foreach (SG_WEB_LANGS as $lg) {
            $locRaw = isset($srcLocales[$lg]) && is_array($srcLocales[$lg]) ? $srcLocales[$lg] : [];
            $out[$lg] = sgWebSanitizeLocaleBlock($locRaw);
        }

        if (empty($out['speakers'])) {
            foreach (SG_WEB_LANGS as $lg) {
                if (!empty($out[$lg]['speakers'])) {
                    $out['speakers'] = $out[$lg]['speakers'];
                    break;
                }
            }
        }
        if ($out['image'] === '') unset($out['image']);

        return $out;
    }
}

if (!function_exists('sgWebLoadLiveSessions')) {
    function sgWebLoadLiveSessions(string $rootDir): array {
        $webinars = [];
        $seriesMeta = null;

        $jsonFile = $rootDir . '/data/sgcms_webinars.json';
        $dec = sgWebReadJsonFile($jsonFile, null);
        if (is_array($dec)) {
            if (!empty($dec['sgcms_webinars']) && is_array($dec['sgcms_webinars'])) {
                $webinars = $dec['sgcms_webinars'];
            } elseif (!empty($dec[0]) && is_array($dec[0])) {
                $webinars = $dec;
            }
            if (!empty($dec['series_meta']) && is_array($dec['series_meta'])) {
                $seriesMeta = $dec['series_meta'];
            }
        }

        if (empty($webinars)) {
            $pubSnapshot = readPublishedSnapshot();
            if (!empty($pubSnapshot['sgcms_webinars']) && is_array($pubSnapshot['sgcms_webinars'])) {
                $webinars = $pubSnapshot['sgcms_webinars'];
            }
            if (!$seriesMeta && !empty($pubSnapshot['sgcms_series_meta']) && is_array($pubSnapshot['sgcms_series_meta'])) {
                $seriesMeta = $pubSnapshot['sgcms_series_meta'];
            }
        }

        if (empty($webinars)) {
            $jsFile = $rootDir . '/assets/js/webinars-data.js';
            if (file_exists($jsFile)) {
                $rawJs = @file_get_contents($jsFile);
                if (preg_match('/window\.SGCMS_WEBINARS\s*=\s*(\[.*?\])\s*;/s', (string)$rawJs, $matches)) {
                    $decJs = json_decode($matches[1], true);
                    if (!empty($decJs) && is_array($decJs)) {
                        $webinars = $decJs;
                    }
                }
            }
        }

        if (!$seriesMeta) {
            $metaFile = $rootDir . '/data/sgcms_series_meta.json';
            $decMeta = sgWebReadJsonFile($metaFile, null);
            if (is_array($decMeta)) {
                $seriesMeta = $decMeta;
            }
        }

        $seriesId = !empty($webinars[0]['series']) ? (string)$webinars[0]['series'] : 'dominica-pilot';
        if ((!$seriesMeta || !is_array($seriesMeta)) && $seriesId === 'dominica-pilot') {
            $seriesMeta = sgWebDefaultDominicaMeta();
        }
        return [
            'sessions'    => is_array($webinars) ? $webinars : [],
            'series_meta' => sgWebSanitizeSeriesMeta($seriesMeta, $seriesId),
        ];
    }
}

if (!function_exists('sgWebReadDraft')) {
    function sgWebReadDraft(string $rootDir): ?array {
        $path = $rootDir . '/data/sgcms_webinars_draft.json';
        $d = sgWebReadJsonFile($path, null);
        return is_array($d) && !empty($d['sessions']) ? $d : null;
    }
}

if (!function_exists('sgWebWriteDraft')) {
    function sgWebWriteDraft(string $rootDir, array $draftData): bool {
        $path = $rootDir . '/data/sgcms_webinars_draft.json';
        return sgWebWriteJsonFile($path, $draftData);
    }
}

if (!function_exists('sgWebClearDraft')) {
    function sgWebClearDraft(string $rootDir): void {
        $path = $rootDir . '/data/sgcms_webinars_draft.json';
        if (file_exists($path)) {
            @unlink($path);
        }
    }
}

if (!function_exists('sgWebListHistory')) {
    function sgWebListHistory(string $rootDir): array {
        $dir = $rootDir . '/data/sgcms_webinars_history';
        if (!is_dir($dir)) return [];
        $files = glob($dir . '/snap_*.json') ?: [];
        rsort($files, SORT_STRING);
        $list = [];
        foreach (array_slice($files, 0, 20) as $file) {
            $d = sgWebReadJsonFile($file, null);
            if (!is_array($d)) continue;
            $list[] = [
                'id'            => basename($file, '.json'),
                'created_at'    => $d['created_at'] ?? '',
                'publisher'     => $d['publisher'] ?? 'Admin',
                'note'          => $d['note'] ?? '',
                'series_id'     => $d['series_id'] ?? '',
                'session_count' => (int)($d['session_count'] ?? (is_array($d['sessions'] ?? null) ? count($d['sessions']) : 0)),
            ];
        }
        return $list;
    }
}

if (!function_exists('sgWebReadHistorySnapshot')) {
    function sgWebReadHistorySnapshot(string $rootDir, string $snapId): ?array {
        if (!preg_match('/^snap_[a-zA-Z0-9_-]+$/', $snapId)) {
            return null;
        }
        $file = $rootDir . '/data/sgcms_webinars_history/' . $snapId . '.json';
        $d = sgWebReadJsonFile($file, null);
        return (is_array($d) && !empty($d['sessions'])) ? $d : null;
    }
}

if (!function_exists('sgWebWriteHistorySnapshot')) {
    function sgWebWriteHistorySnapshot(string $rootDir, string $publisher, string $note = 'Published update'): ?string {
        $live = sgWebLoadLiveSessions($rootDir);
        $sessions = $live['sessions'] ?? [];
        if (empty($sessions)) return null;

        $draftSnap = readDraftSnapshot();
        $pubSnap = readPublishedSnapshot();
        $schedule = $draftSnap['sgcms_webinar_schedule'] ?? ($pubSnap['sgcms_webinar_schedule'] ?? []);

        $dir = $rootDir . '/data/sgcms_webinars_history';
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }

        $rand = substr(bin2hex(random_bytes(3)), 0, 6);
        $snapId = 'snap_' . gmdate('Ymd_His') . '_' . $rand;
        $seriesId = !empty($sessions[0]['series']) ? (string)$sessions[0]['series'] : '';

        $payload = [
            'id'            => $snapId,
            'created_at'    => gmdate('Y-m-d\TH:i:s\Z'),
            'publisher'     => $publisher ?: 'Admin',
            'note'          => $note ?: 'Snapshot',
            'series_id'     => $seriesId,
            'session_count' => count($sessions),
            'series_meta'   => $live['series_meta'],
            'sessions'      => $sessions,
            'schedule'      => is_array($schedule) ? $schedule : [],
        ];
        if (!sgWebWriteJsonFile($dir . '/' . $snapId . '.json', $payload)) {
            return null;
        }

        // Retain newest 15 snapshots
        $files = glob($dir . '/snap_*.json') ?: [];
        if (count($files) > 15) {
            rsort($files, SORT_STRING);
            foreach (array_slice($files, 15) as $oldFile) {
                @unlink($oldFile);
            }
        }
        return $snapId;
    }
}

if (!function_exists('sgWebGenerateSessionHtmlShell')) {
    function sgWebGenerateSessionHtmlShell(string $lang, string $dir, string $title, string $description, string $slug, string $skipText, string $assetVersion = '20261202_events2'): string {
        $localePrefix = ($lang === 'en') ? '' : ('/' . $lang);
        $canonicalUrl = "https://sharifgroup.ae{$localePrefix}/events/{$slug}/";
        return <<<HTML
<!DOCTYPE html>
<html class="scroll-smooth" lang="{$lang}" dir="{$dir}">
<head>
  <!-- Google Tag Manager -->
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','GTM-WQV73SMP');</script>
  <!-- End Google Tag Manager -->

  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{$title} | Sharif Group Dubai</title>
  <meta name="description" content="{$description}">
  <link rel="canonical" href="{$canonicalUrl}">
  <link rel="alternate" hreflang="en" href="https://sharifgroup.ae/events/{$slug}/">
  <link rel="alternate" hreflang="fa" href="https://sharifgroup.ae/fa/events/{$slug}/">
  <link rel="alternate" hreflang="ar" href="https://sharifgroup.ae/ar/events/{$slug}/">
  <link rel="alternate" hreflang="zh" href="https://sharifgroup.ae/zh/events/{$slug}/">
  <link rel="alternate" hreflang="x-default" href="https://sharifgroup.ae/events/{$slug}/">

  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=20261109">
  <link rel="shortcut icon" href="/favicon.ico?v=20261109">
  <meta name="theme-color" content="#0a0a0a">

  <!-- Typography & Styling -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700;800&family=Noto+Sans+SC:wght@300;400;500;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Vazirmatn:wght@300;400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="/assets/css/tailwind.min.css?v={$assetVersion}">
  <link rel="stylesheet" href="/assets/css/multilingual.css?v={$assetVersion}">
  <link rel="stylesheet" href="/assets/css/webinars.css?v={$assetVersion}">
  <link rel="stylesheet" href="/assets/css/events.css?v={$assetVersion}">
  <link rel="stylesheet" href="/assets/css/navbar.css?v={$assetVersion}">
</head>
<body class="font-sans antialiased events-detail-view lang-{$lang}">
  <!-- Google Tag Manager (noscript) -->
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WQV73SMP" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
  <!-- End Google Tag Manager (noscript) -->

  <a class="skip" href="#main">{$skipText}</a>
  <div class="demo-bar" id="demoBar" style="display:none"></div>
  <header class="site-header" id="main-header"></header>
  <nav class="drawer" id="drawer" aria-label="Mobile Navigation"></nav>
  <main id="main" tabindex="-1"></main>
  <footer class="relative text-neutral-200 pt-32 pb-8 overflow-hidden z-10" id="siteFooter"></footer>
  <button class="demo-fab" id="demoFab" type="button" style="display:none" aria-label="Demo controls"></button>
  <div class="demo-panel" id="demoPanel" role="dialog" aria-label="Demo controls" style="display:none"></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script src="/assets/js/webinars-i18n.js?v={$assetVersion}"></script>
  <script src="/assets/js/webinars-data.js?v={$assetVersion}"></script>
  <script src="/assets/js/navbar.js?v={$assetVersion}"></script>
  <script src="/assets/js/webinars-app.js?v={$assetVersion}"></script>
  <script defer src="/assets/js/whatsapp-widget.js"></script>
</body>
</html>
HTML;
    }
}

if (!function_exists('sgWebWriteSessionShells')) {
    function sgWebWriteSessionShells(string $rootDir, array $sessions, array $oldSessions = [], bool $cleanupRemoved = false): void {
        $newSlugs = [];
        foreach ($sessions as $s) {
            if (!empty($s['slug'])) $newSlugs[] = (string)$s['slug'];
        }

        if ($cleanupRemoved && !empty($oldSessions)) {
            foreach ($oldSessions as $oldS) {
                $oldSlug = preg_replace('/[^a-z0-9_-]/i', '', (string)($oldS['slug'] ?? ''));
                if ($oldSlug === '' || in_array($oldSlug, $newSlugs, true)) continue;
                foreach (['events', 'fa/events', 'ar/events', 'zh/events', 'webinars', 'fa/webinars', 'ar/webinars', 'zh/webinars'] as $base) {
                    $oldDir = $rootDir . '/' . $base . '/' . $oldSlug;
                    if (is_dir($oldDir)) {
                        foreach ((array)glob($oldDir . '/*') as $f) {
                            if (is_file($f)) @unlink($f);
                        }
                        @rmdir($oldDir);
                    }
                }
            }
        }

        $skipMap = [
            'en' => ['dir' => 'ltr', 'base' => 'events',    'skip' => 'Skip to content'],
            'fa' => ['dir' => 'rtl', 'base' => 'fa/events', 'skip' => 'رفتن به محتوا'],
            'ar' => ['dir' => 'rtl', 'base' => 'ar/events', 'skip' => 'الانتقال إلى المحتوى'],
            'zh' => ['dir' => 'ltr', 'base' => 'zh/events', 'skip' => '跳转到主要内容'],
        ];

        foreach ($sessions as $s) {
            $sSlug = (string)($s['slug'] ?? '');
            if ($sSlug === '') continue;
            $fallbackTitle = (string)($s['en']['title'] ?? ($s['fa']['title'] ?? ('Session ' . ($s['session_no'] ?? 1))));
            $fallbackDesc  = (string)($s['en']['excerpt'] ?? ($s['fa']['excerpt'] ?? ''));

            foreach ($skipMap as $lg => $cfg) {
                $tRaw = trim((string)($s[$lg]['title'] ?? '')) ?: $fallbackTitle;
                $dRaw = trim((string)($s[$lg]['excerpt'] ?? '')) ?: $fallbackDesc;
                $tSafe = htmlspecialchars($tRaw, ENT_QUOTES, 'UTF-8');
                $dSafe = htmlspecialchars($dRaw, ENT_QUOTES, 'UTF-8');

                $dirPath = $rootDir . '/' . $cfg['base'] . '/' . $sSlug;
                if (!is_dir($dirPath)) {
                    @mkdir($dirPath, 0755, true);
                }
                $html = sgWebGenerateSessionHtmlShell($lg, $cfg['dir'], $tSafe, $dSafe, $sSlug, $cfg['skip']);
                @file_put_contents($dirPath . '/index.html', $html, LOCK_EX);
            }
        }
    }
}

if (!function_exists('sgWebPublishLive')) {
    /**
     * Atomically writes live webinar JSON/JS feeds, series metadata, snapshots,
     * static HTML shells, and runs homepage artifact regeneration.
     */
    function sgWebPublishLive(
        string $rootDir,
        array $sessions,
        array $seriesMeta,
        ?int $heroSessionNo = null,
        array $scheduleOverrides = [],
        string $publisher = 'Admin',
        string $note = 'Published Webinar Series',
        bool $cleanupRemovedSlugs = false,
        array $oldSessionsForCleanup = [],
        bool $writeSnapshot = true,
        bool $writeHtmlShells = true
    ): array {
        if ($writeSnapshot) {
            sgWebWriteHistorySnapshot($rootDir, $publisher, $note);
        }

        $activeSeriesId = !empty($sessions[0]['series']) ? (string)$sessions[0]['series'] : ($seriesMeta['series_id'] ?: 'dominica-pilot');
        $cleanMeta = sgWebSanitizeSeriesMeta($seriesMeta, $activeSeriesId);

        // Preserve any session-level schedule map cleanly synced with $sessions
        $scheduleSessions = $scheduleOverrides['sessions'] ?? [];
        if (!is_array($scheduleSessions)) $scheduleSessions = [];
        foreach ($sessions as $s) {
            $sNo = (int)($s['session_no'] ?? 1);
            $scheduleSessions[$sNo] = [
                'start_utc'    => $s['start_utc'],
                'duration_min' => $s['duration_min'],
                'event_status' => $s['event_status'],
                'reg_status'   => $s['reg_status'] ?? (!empty($s['registration_open']) ? 'open' : 'closed'),
                'join_visibility' => $s['join_visibility'] ?? 'public',
                'join_url'     => $s['join_url'] ?? '',
            ];
        }
        $schedule = [
            'active_session_no' => $heroSessionNo,
            'updated_at'        => gmdate('Y-m-d\TH:i:s\Z'),
            'sessions'          => $scheduleSessions,
        ];

        $feedPayload = [
            'sgcms_webinars' => $sessions,
            'series_meta'    => $cleanMeta,
        ];

        sgWebWriteJsonFile($rootDir . '/data/sgcms_webinars.json', $feedPayload);
        sgWebWriteJsonFile($rootDir . '/data/sgcms_series_meta.json', $cleanMeta);
        sgWebWriteJsonFile($rootDir . '/assets/data/webinars.json', $feedPayload);

        $jsContent = "/* Auto-generated by Sharif Group CMS */\n";
        $jsContent .= "window.SGCMS_DATA_VERSION = " . time() . ";\n";
        $jsContent .= "window.SGCMS_WEBINARS = " . json_encode($sessions, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . ";\n";
        $jsContent .= "window.SGCMS_ACTIVE_SERIES = " . json_encode($activeSeriesId) . ";\n";
        $jsContent .= "window.SGCMS_HERO_SESSION_NO = " . ($heroSessionNo !== null ? (int)$heroSessionNo : "null") . ";\n";
        $jsContent .= "window.SGCMS_SERIES_META = " . json_encode($cleanMeta, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . ";\n";
        @file_put_contents($rootDir . '/assets/js/webinars-data.js', $jsContent, LOCK_EX);

        $demoJs = $rootDir . '/Sharif-Webinars-Demo_1/sharif-webinars-demo/assets/js/webinars-data.js';
        if (file_exists($demoJs)) {
            @file_put_contents($demoJs, $jsContent, LOCK_EX);
        }

        // Sync snapshot containers cleanly
        $pubDataDir = $rootDir . '/assets/data';
        foreach (['draft_content.json', 'published_content.json'] as $fSnap) {
            $snapPath = $rootDir . '/admin/api/' . $fSnap;
            $decSnap = sgWebReadJsonFile($snapPath, null);
            if (is_array($decSnap)) {
                $decSnap['sgcms_webinars'] = $sessions;
                $decSnap['sgcms_series_meta'] = $cleanMeta;
                $decSnap['sgcms_webinar_schedule'] = $schedule;
                sgWebWriteJsonFile($snapPath, $decSnap);
                if ($fSnap === 'published_content.json') {
                    sgWebWriteJsonFile($pubDataDir . '/published_content.json', $decSnap);
                }
            }
        }

        // Keep data/sgcms_series_catalog.json active record updated
        $catalogFile = $rootDir . '/data/sgcms_series_catalog.json';
        $catData = sgWebReadJsonFile($catalogFile, ['catalog' => []]);
        if (!isset($catData['catalog']) || !is_array($catData['catalog'])) {
            $catData['catalog'] = [];
        }
        $nowIso = gmdate('Y-m-d\TH:i:s\Z');
        $foundIdx = -1;
        foreach ($catData['catalog'] as $idx => &$catItem) {
            if (($catItem['series_id'] ?? '') === $activeSeriesId) {
                $foundIdx = $idx;
            } elseif (($catItem['status'] ?? '') === 'active') {
                $catItem['status'] = 'completed';
                $catItem['updated_at'] = $nowIso;
            }
        }
        unset($catItem);

        $existingName = ($foundIdx >= 0 && !empty($catData['catalog'][$foundIdx]['series_name']))
            ? $catData['catalog'][$foundIdx]['series_name']
            : ($cleanMeta['series_name'] ?: ($cleanMeta['locales']['en']['series_title'] ?? ucwords(str_replace('-', ' ', $activeSeriesId))));

        $updatedCatEntry = [
            'series_id'        => $activeSeriesId,
            'series_name'      => $existingName,
            'series_tag'       => $cleanMeta['locales']['en']['series_tag'] ?? ($sessions[0]['en']['series_tag'] ?? ''),
            'category'         => $sessions[0]['category'] ?? ($cleanMeta['category'] ?: 'Citizenship'),
            'subcategory'      => $sessions[0]['subcategory'] ?? ($cleanMeta['subcategory'] ?: 'dominica'),
            'primary_language' => $sessions[0]['language_code'] ?? 'fa',
            'session_count'    => count($sessions),
            'status'           => 'active',
            'created_at'       => ($foundIdx >= 0 && !empty($catData['catalog'][$foundIdx]['created_at'])) ? $catData['catalog'][$foundIdx]['created_at'] : $nowIso,
            'updated_at'       => $nowIso,
            'series_meta'      => $cleanMeta,
            'sessions'         => array_map(static function ($s) {
                return [
                    'session_no'   => $s['session_no'],
                    'id'           => $s['id'],
                    'slug'         => $s['slug'],
                    'title'        => $s['en']['title'] ?? ($s['fa']['title'] ?? ''),
                    'start_utc'    => $s['start_utc'],
                    'event_status' => $s['event_status'],
                ];
            }, $sessions),
            'full_sessions'    => $sessions,
        ];
        if ($foundIdx >= 0) {
            $catData['catalog'][$foundIdx] = $updatedCatEntry;
        } else {
            array_unshift($catData['catalog'], $updatedCatEntry);
        }
        sgWebWriteJsonFile($catalogFile, $catData);

        // Rebuild HTML session shells if slugs changed, new series activated, or full publish requested
        if ($writeHtmlShells) {
            sgWebWriteSessionShells($rootDir, $sessions, $oldSessionsForCleanup, $cleanupRemovedSlugs);
        }

        // Run homepage/locale SSG regeneration
        $regenScript = __DIR__ . '/webinars-regen.php';
        if (file_exists($regenScript)) {
            require_once $regenScript;
            if (function_exists('regenerateWebinars')) {
                @regenerateWebinars($rootDir, [
                    'sgcms_webinars'         => $sessions,
                    'sgcms_series_meta'      => $cleanMeta,
                    'sgcms_webinar_schedule' => $schedule,
                ]);
            }
        }

        // Clear active-series draft once published live
        sgWebClearDraft($rootDir);

        return [
            'series_id'       => $activeSeriesId,
            'series_meta'     => $cleanMeta,
            'sessions'        => $sessions,
            'hero_session_no' => $heroSessionNo,
            'history'         => sgWebListHistory($rootDir),
        ];
    }
}
