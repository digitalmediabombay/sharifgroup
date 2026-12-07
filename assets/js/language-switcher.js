/**
 * Sharif Group Multi-Language & i18n Translation Engine
 * Supported Languages: English (en), Arabic (ar), Persian (fa), Chinese (zh)
 * Includes site-wide Eastern Arabic & Persian Numeral Localization
 */

(function () {
    'use strict';

    // T24: Idempotency guard — prevents double-translation when applyTranslations is called multiple times for the same language
    var _lastAppliedLang = null;

    // === BEGIN SG_GEO_I18N ===
    window.SG_COUNTRIES_I18N = {"Afghanistan":{"ar":"أفغانستان","fa":"افغانستان","zh":"阿富汗"},"Albania":{"ar":"ألبانيا","fa":"آلبانی","zh":"阿尔巴尼亚"},"Algeria":{"ar":"الجزائر","fa":"الجزایر","zh":"阿尔及利亚"},"Andorra":{"ar":"أندورا","fa":"آندورا","zh":"安道尔"},"Angola":{"ar":"أنغولا","fa":"آنگولا","zh":"安哥拉"},"Antigua and Barbuda":{"ar":"أنتيغوا وبربودا","fa":"آنتیگوا و باربودا","zh":"安提瓜和巴布达"},"Argentina":{"ar":"الأرجنتين","fa":"آرژانتین","zh":"阿根廷"},"Armenia":{"ar":"أرمينيا","fa":"ارمنستان","zh":"亚美尼亚"},"Australia":{"ar":"أستراليا","fa":"استرالیا","zh":"澳大利亚"},"Austria":{"ar":"النمسا","fa":"اتریش","zh":"奥地利"},"Azerbaijan":{"ar":"أذربيجان","fa":"جمهوری آذربایجان","zh":"阿塞拜疆"},"Bahamas":{"ar":"جزر البهاما","fa":"باهاما","zh":"巴哈马"},"Bahrain":{"ar":"البحرين","fa":"بحرین","zh":"巴林"},"Bangladesh":{"ar":"بنغلاديش","fa":"بنگلادش","zh":"孟加拉国"},"Barbados":{"ar":"بربادوس","fa":"باربادوس","zh":"巴巴多斯"},"Belarus":{"ar":"بيلاروس","fa":"بلاروس","zh":"白俄罗斯"},"Belgium":{"ar":"بلجيكا","fa":"بلژیک","zh":"比利时"},"Belize":{"ar":"بليز","fa":"بلیز","zh":"伯利兹"},"Benin":{"ar":"بنين","fa":"بنین","zh":"贝宁"},"Bhutan":{"ar":"بوتان","fa":"بوتان","zh":"不丹"},"Bolivia":{"ar":"بوليفيا","fa":"بولیوی","zh":"玻利维亚"},"Bosnia and Herzegovina":{"ar":"البوسنة والهرسك","fa":"بوسنی و هرزگوین","zh":"波斯尼亚和黑塞哥维那"},"Botswana":{"ar":"بوتسوانا","fa":"بوتسوانا","zh":"博茨瓦纳"},"Brazil":{"ar":"البرازيل","fa":"برزیل","zh":"巴西"},"Brunei":{"ar":"بروناي","fa":"برونئی","zh":"文莱"},"Bulgaria":{"ar":"بلغاريا","fa":"بلغارستان","zh":"保加利亚"},"Burkina Faso":{"ar":"بوركينا فاسو","fa":"بورکینافاسو","zh":"布基纳法索"},"Burundi":{"ar":"بوروندي","fa":"بوروندی","zh":"布隆迪"},"Cabo Verde":{"ar":"الرأس الأخضر","fa":"کیپ‌ورد","zh":"佛得角"},"Cambodia":{"ar":"كمبوديا","fa":"کامبوج","zh":"柬埔寨"},"Cameroon":{"ar":"الكاميرون","fa":"کامرون","zh":"喀麦隆"},"Canada":{"ar":"كندا","fa":"کانادا","zh":"加拿大"},"Cape Verde":{"ar":"الرأس الأخضر","fa":"کیپ‌ورد","zh":"佛得角"},"Central African Republic":{"ar":"جمهورية أفريقيا الوسطى","fa":"جمهوری افریقای مرکزی","zh":"中非共和国"},"Chad":{"ar":"تشاد","fa":"چاد","zh":"乍得"},"Chile":{"ar":"تشيلي","fa":"شیلی","zh":"智利"},"China":{"ar":"الصين","fa":"چین","zh":"中国"},"Colombia":{"ar":"كولومبيا","fa":"کلمبیا","zh":"哥伦比亚"},"Comoros":{"ar":"جزر القمر","fa":"کومور","zh":"科摩罗"},"Congo":{"ar":"الكونغو - برازافيل","fa":"کنگو - برازویل","zh":"刚果（布）"},"Congo (Congo-Brazzaville)":{"ar":"الكونغو - برازافيل","fa":"کنگو - برازویل","zh":"刚果（布）"},"Congo (Dem. Rep.)":{"ar":"الكونغو - كينشاسا","fa":"کنگو - کینشاسا","zh":"刚果（金）"},"Costa Rica":{"ar":"كوستاريكا","fa":"کاستاریکا","zh":"哥斯达黎加"},"Cote d'Ivoire (Ivory Coast)":{"ar":"ساحل العاج","fa":"ساحل عاج","zh":"科特迪瓦"},"Croatia":{"ar":"كرواتيا","fa":"کرواسی","zh":"克罗地亚"},"Cuba":{"ar":"كوبا","fa":"کوبا","zh":"古巴"},"Cyprus":{"ar":"قبرص","fa":"قبرس","zh":"塞浦路斯"},"Czech Republic":{"ar":"التشيك","fa":"چک","zh":"捷克"},"Czechia (Czech Republic)":{"ar":"التشيك","fa":"چک","zh":"捷克"},"Democratic Republic of the Congo":{"ar":"الكونغو - كينشاسا","fa":"کنگو - کینشاسا","zh":"刚果（金）"},"Denmark":{"ar":"الدانمرك","fa":"دانمارک","zh":"丹麦"},"Djibouti":{"ar":"جيبوتي","fa":"جیبوتی","zh":"吉布提"},"Dominica":{"ar":"دومينيكا","fa":"دومینیکا","zh":"多米尼克"},"Dominican Republic":{"ar":"جمهورية الدومينيكان","fa":"جمهوری دومینیکن","zh":"多米尼加共和国"},"Ecuador":{"ar":"الإكوادور","fa":"اکوادور","zh":"厄瓜多尔"},"Egypt":{"ar":"مصر","fa":"مصر","zh":"埃及"},"El Salvador":{"ar":"السلفادور","fa":"السالوادور","zh":"萨尔瓦多"},"Equatorial Guinea":{"ar":"غينيا الاستوائية","fa":"گینهٔ استوایی","zh":"赤道几内亚"},"Eritrea":{"ar":"إريتريا","fa":"اریتره","zh":"厄立特里亚"},"Estonia":{"ar":"إستونيا","fa":"استونی","zh":"爱沙尼亚"},"Eswatini":{"ar":"إسواتيني","fa":"اسواتینی","zh":"斯威士兰"},"Eswatini (formerly Swaziland)":{"ar":"إسواتيني","fa":"اسواتینی","zh":"斯威士兰"},"Ethiopia":{"ar":"إثيوبيا","fa":"اتیوپی","zh":"埃塞俄比亚"},"Fiji":{"ar":"فيجي","fa":"فیجی","zh":"斐济"},"Finland":{"ar":"فنلندا","fa":"فنلاند","zh":"芬兰"},"France":{"ar":"فرنسا","fa":"فرانسه","zh":"法国"},"Gabon":{"ar":"الغابون","fa":"گابن","zh":"加蓬"},"Gambia":{"ar":"غامبيا","fa":"گامبیا","zh":"冈比亚"},"Georgia":{"ar":"جورجيا","fa":"گرجستان","zh":"格鲁吉亚"},"Germany":{"ar":"ألمانيا","fa":"آلمان","zh":"德国"},"Ghana":{"ar":"غانا","fa":"غنا","zh":"加纳"},"Greece":{"ar":"اليونان","fa":"یونان","zh":"希腊"},"Grenada":{"ar":"غرينادا","fa":"گرنادا","zh":"格林纳达"},"Guatemala":{"ar":"غواتيمالا","fa":"گواتمالا","zh":"危地马拉"},"Guinea":{"ar":"غينيا","fa":"گینه","zh":"几内亚"},"Guinea-Bissau":{"ar":"غينيا بيساو","fa":"گینهٔ بیسائو","zh":"几内亚比绍"},"Guyana":{"ar":"غيانا","fa":"گویان","zh":"圭亚那"},"Haiti":{"ar":"هايتي","fa":"هائیتی","zh":"海地"},"Honduras":{"ar":"هندوراس","fa":"هندوراس","zh":"洪都拉斯"},"Hong Kong":{"ar":"هونغ كونغ","fa":"هنگ‌کنگ","zh":"中国香港"},"Hungary":{"ar":"هنغاريا","fa":"مجارستان","zh":"匈牙利"},"Iceland":{"ar":"آيسلندا","fa":"ایسلند","zh":"冰岛"},"India":{"ar":"الهند","fa":"هند","zh":"印度"},"Indonesia":{"ar":"إندونيسيا","fa":"اندونزی","zh":"印度尼西亚"},"Iran":{"ar":"إيران","fa":"ایران","zh":"伊朗"},"Iraq":{"ar":"العراق","fa":"عراق","zh":"伊拉克"},"Ireland":{"ar":"أيرلندا","fa":"ایرلند","zh":"爱尔兰"},"Israel":{"ar":"إسرائيل","fa":"اسرائیل","zh":"以色列"},"Italy":{"ar":"إيطاليا","fa":"ایتالیا","zh":"意大利"},"Ivory Coast":{"ar":"ساحل العاج","fa":"ساحل عاج","zh":"科特迪瓦"},"Jamaica":{"ar":"جامايكا","fa":"جامائیکا","zh":"牙买加"},"Japan":{"ar":"اليابان","fa":"ژاپن","zh":"日本"},"Jordan":{"ar":"الأردن","fa":"اردن","zh":"约旦"},"Kazakhstan":{"ar":"كازاخستان","fa":"قزاقستان","zh":"哈萨克斯坦"},"Kenya":{"ar":"كينيا","fa":"کنیا","zh":"肯尼亚"},"Kiribati":{"ar":"كيريباتي","fa":"کیریباتی","zh":"基里巴斯"},"Kosovo":{"ar":"كوسوفو","fa":"کوزوو","zh":"科索沃"},"Kuwait":{"ar":"الكويت","fa":"کویت","zh":"科威特"},"Kyrgyzstan":{"ar":"قيرغيزستان","fa":"قرقیزستان","zh":"吉尔吉斯斯坦"},"Laos":{"ar":"لاوس","fa":"لائوس","zh":"老挝"},"Latvia":{"ar":"لاتفيا","fa":"لتونی","zh":"拉脱维亚"},"Lebanon":{"ar":"لبنان","fa":"لبنان","zh":"黎巴嫩"},"Lesotho":{"ar":"ليسوتو","fa":"لسوتو","zh":"莱索托"},"Liberia":{"ar":"ليبيريا","fa":"لیبریا","zh":"利比里亚"},"Libya":{"ar":"ليبيا","fa":"لیبی","zh":"利比亚"},"Liechtenstein":{"ar":"ليختنشتاين","fa":"لیختن‌اشتاین","zh":"列支敦士登"},"Lithuania":{"ar":"ليتوانيا","fa":"لیتوانی","zh":"立陶宛"},"Luxembourg":{"ar":"لوكسمبورغ","fa":"لوکزامبورگ","zh":"卢森堡"},"Macao":{"ar":"ماكاو","fa":"ماکائو","zh":"中国澳门"},"Madagascar":{"ar":"مدغشقر","fa":"ماداگاسکار","zh":"马达加斯加"},"Malawi":{"ar":"ملاوي","fa":"مالاوی","zh":"马拉维"},"Malaysia":{"ar":"ماليزيا","fa":"مالزی","zh":"马来西亚"},"Maldives":{"ar":"جزر المالديف","fa":"مالدیو","zh":"马尔代夫"},"Mali":{"ar":"مالي","fa":"مالی","zh":"马里"},"Malta":{"ar":"مالطا","fa":"مالت","zh":"马耳他"},"Marshall Islands":{"ar":"جزر مارشال","fa":"جزایر مارشال","zh":"马绍尔群岛"},"Mauritania":{"ar":"موريتانيا","fa":"موریتانی","zh":"毛里塔尼亚"},"Mauritius":{"ar":"موريشيوس","fa":"موریس","zh":"毛里求斯"},"Mexico":{"ar":"المكسيك","fa":"مکزیک","zh":"墨西哥"},"Micronesia":{"ar":"ميكرونيزيا","fa":"میکرونزی","zh":"密克罗尼西亚"},"Moldova":{"ar":"مولدوفا","fa":"مولداوی","zh":"摩尔多瓦"},"Monaco":{"ar":"موناكو","fa":"موناکو","zh":"摩纳哥"},"Mongolia":{"ar":"منغوليا","fa":"مغولستان","zh":"蒙古"},"Montenegro":{"ar":"الجبل الأسود","fa":"مونته‌نگرو","zh":"黑山"},"Morocco":{"ar":"المغرب","fa":"مراکش","zh":"摩洛哥"},"Mozambique":{"ar":"موزمبيق","fa":"موزامبیک","zh":"莫桑比克"},"Myanmar":{"ar":"ميانمار (بورما)","fa":"میانمار (برمه)","zh":"缅甸"},"Myanmar (formerly Burma)":{"ar":"ميانمار (بورما)","fa":"میانمار (برمه)","zh":"缅甸"},"Namibia":{"ar":"ناميبيا","fa":"نامیبیا","zh":"纳米比亚"},"Nauru":{"ar":"ناورو","fa":"نائورو","zh":"瑙鲁"},"Nepal":{"ar":"نيبال","fa":"نپال","zh":"尼泊尔"},"Netherlands":{"ar":"هولندا","fa":"هلند","zh":"荷兰"},"New Zealand":{"ar":"نيوزيلندا","fa":"نیوزیلند","zh":"新西兰"},"Nicaragua":{"ar":"نيكاراغوا","fa":"نیکاراگوئه","zh":"尼加拉瓜"},"Niger":{"ar":"النيجر","fa":"نیجر","zh":"尼日尔"},"Nigeria":{"ar":"نيجيريا","fa":"نیجریه","zh":"尼日利亚"},"North Korea":{"ar":"كوريا الشمالية","fa":"کرهٔ شمالی","zh":"朝鲜"},"North Macedonia":{"ar":"مقدونيا الشمالية","fa":"مقدونیهٔ شمالی","zh":"北马其顿"},"Norway":{"ar":"النرويج","fa":"نروژ","zh":"挪威"},"Oman":{"ar":"عُمان","fa":"عمان","zh":"阿曼"},"Pakistan":{"ar":"باكستان","fa":"پاکستان","zh":"巴基斯坦"},"Palau":{"ar":"بالاو","fa":"پالائو","zh":"帕劳"},"Palestine":{"ar":"الأراضي الفلسطينية","fa":"سرزمین‌های فلسطینی","zh":"巴勒斯坦领土"},"Palestinian Territories":{"ar":"الأراضي الفلسطينية","fa":"سرزمین‌های فلسطینی","zh":"巴勒斯坦领土"},"Panama":{"ar":"بنما","fa":"پاناما","zh":"巴拿马"},"Papua New Guinea":{"ar":"بابوا غينيا الجديدة","fa":"پاپوا گینهٔ نو","zh":"巴布亚新几内亚"},"Paraguay":{"ar":"باراغواي","fa":"پاراگوئه","zh":"巴拉圭"},"Peru":{"ar":"بيرو","fa":"پرو","zh":"秘鲁"},"Philippines":{"ar":"الفلبين","fa":"فیلیپین","zh":"菲律宾"},"Poland":{"ar":"بولندا","fa":"لهستان","zh":"波兰"},"Portugal":{"ar":"البرتغال","fa":"پرتغال","zh":"葡萄牙"},"Qatar":{"ar":"قطر","fa":"قطر","zh":"卡塔尔"},"Romania":{"ar":"رومانيا","fa":"رومانی","zh":"罗马尼亚"},"Russia":{"ar":"روسيا","fa":"روسیه","zh":"俄罗斯"},"Russian Federation":{"ar":"روسيا","fa":"روسیه","zh":"俄罗斯"},"Rwanda":{"ar":"رواندا","fa":"رواندا","zh":"卢旺达"},"Saint Kitts and Nevis":{"ar":"سانت كيتس ونيفيس","fa":"سنت کیتس و نویس","zh":"圣基茨和尼维斯"},"Saint Lucia":{"ar":"سانت لوسيا","fa":"سنت لوسیا","zh":"圣卢西亚"},"Saint Vincent and the Grenadines":{"ar":"سانت فنسنت وجزر غرينادين","fa":"سنت وینسنت و گرنادین","zh":"圣文森特和格林纳丁斯"},"Samoa":{"ar":"ساموا","fa":"ساموآ","zh":"萨摩亚"},"San Marino":{"ar":"سان مارينو","fa":"سان‌مارینو","zh":"圣马力诺"},"Sao Tome and Principe":{"ar":"ساو تومي وبرينسيبي","fa":"سائوتومه و پرینسیپ","zh":"圣多美和普林西比"},"Saudi Arabia":{"ar":"المملكة العربية السعودية","fa":"عربستان سعودی","zh":"沙特阿拉伯"},"Senegal":{"ar":"السنغال","fa":"سنگال","zh":"塞内加尔"},"Serbia":{"ar":"صربيا","fa":"صربستان","zh":"塞尔维亚"},"Seychelles":{"ar":"سيشل","fa":"سیشل","zh":"塞舌尔"},"Sierra Leone":{"ar":"سيراليون","fa":"سیرالئون","zh":"塞拉利昂"},"Singapore":{"ar":"سنغافورة","fa":"سنگاپور","zh":"新加坡"},"Slovakia":{"ar":"سلوفاكيا","fa":"اسلواکی","zh":"斯洛伐克"},"Slovenia":{"ar":"سلوفينيا","fa":"اسلوونی","zh":"斯洛文尼亚"},"Solomon Islands":{"ar":"جزر سليمان","fa":"جزایر سلیمان","zh":"所罗门群岛"},"Somalia":{"ar":"الصومال","fa":"سومالی","zh":"索马里"},"South Africa":{"ar":"جنوب أفريقيا","fa":"افریقای جنوبی","zh":"南非"},"South Korea":{"ar":"كوريا الجنوبية","fa":"کرهٔ جنوبی","zh":"韩国"},"South Sudan":{"ar":"جنوب السودان","fa":"سودان جنوبی","zh":"南苏丹"},"Spain":{"ar":"إسبانيا","fa":"اسپانیا","zh":"西班牙"},"Sri Lanka":{"ar":"سريلانكا","fa":"سری‌لانکا","zh":"斯里兰卡"},"St. Vincent and the Grenadines":{"ar":"سانت فنسنت وجزر غرينادين","fa":"سنت وینسنت و گرنادین","zh":"圣文森特和格林纳丁斯"},"Sudan":{"ar":"السودان","fa":"سودان","zh":"苏丹"},"Suriname":{"ar":"سورينام","fa":"سورینام","zh":"苏里南"},"Sweden":{"ar":"السويد","fa":"سوئد","zh":"瑞典"},"Switzerland":{"ar":"سويسرا","fa":"سوئیس","zh":"瑞士"},"Syria":{"ar":"سوريا","fa":"سوریه","zh":"叙利亚"},"Taiwan":{"ar":"تايوان","fa":"تایوان","zh":"台湾"},"Tajikistan":{"ar":"طاجيكستان","fa":"تاجیکستان","zh":"塔吉克斯坦"},"Tanzania":{"ar":"تنزانيا","fa":"تانزانیا","zh":"坦桑尼亚"},"Thailand":{"ar":"تايلاند","fa":"تایلند","zh":"泰国"},"Timor-Leste":{"ar":"تيمور - ليشتي","fa":"تیمور-لسته","zh":"东帝汶"},"Togo":{"ar":"توغو","fa":"توگو","zh":"多哥"},"Tonga":{"ar":"تونغا","fa":"تونگا","zh":"汤加"},"Trinidad and Tobago":{"ar":"ترينيداد وتوباغو","fa":"ترینیداد و توباگو","zh":"特立尼达和多巴哥"},"Tunisia":{"ar":"تونس","fa":"تونس","zh":"突尼斯"},"Turkey":{"ar":"تركيا","fa":"ترکیه","zh":"土耳其"},"Turkmenistan":{"ar":"تركمانستان","fa":"ترکمنستان","zh":"土库曼斯坦"},"Tuvalu":{"ar":"توفالو","fa":"تووالو","zh":"图瓦卢"},"Türkiye":{"ar":"تركيا","fa":"ترکیه","zh":"土耳其"},"Uganda":{"ar":"أوغندا","fa":"اوگاندا","zh":"乌干达"},"Ukraine":{"ar":"أوكرانيا","fa":"اوکراین","zh":"乌克兰"},"United Arab Emirates":{"ar":"الإمارات العربية المتحدة","fa":"امارات متحده عربی","zh":"阿拉伯联合酋长国"},"United Kingdom":{"ar":"المملكة المتحدة","fa":"بریتانیا","zh":"英国"},"United States of America":{"ar":"الولايات المتحدة","fa":"ایالات متحده","zh":"美国"},"Uruguay":{"ar":"أورغواي","fa":"اروگوئه","zh":"乌拉圭"},"Uzbekistan":{"ar":"أوزبكستان","fa":"ازبکستان","zh":"乌兹别克斯坦"},"Vanuatu":{"ar":"فانواتو","fa":"وانواتو","zh":"瓦努阿图"},"Vatican City":{"ar":"الفاتيكان","fa":"واتیکان","zh":"梵蒂冈"},"Venezuela":{"ar":"فنزويلا","fa":"ونزوئلا","zh":"委内瑞拉"},"Viet Nam":{"ar":"فيتنام","fa":"ویتنام","zh":"越南"},"Vietnam":{"ar":"فيتنام","fa":"ویتنام","zh":"越南"},"Yemen":{"ar":"اليمن","fa":"یمن","zh":"也门"},"Zambia":{"ar":"زامبيا","fa":"زامبیا","zh":"赞比亚"},"Zimbabwe":{"ar":"زيمبابوي","fa":"زیمبابوه","zh":"津巴布韦"}};
    window.sgTranslateCountry = function (enName, lang) {
        var l = String(lang || 'en').toLowerCase();
        if (l === 'en' || !enName) return enName || '';
        var row = window.SG_COUNTRIES_I18N[enName];
        if (row && row[l]) return row[l];
        return enName;
    };
    window.sgTranslateVisaBadge = function (badgeStr, lang) {
        var l = String(lang || 'en').toLowerCase();
        var s = String(badgeStr || '');
        if (l === 'en' || !s) return s;
        if (l === 'ar') {
            s = s
                .replace(/EVISA\s*-\s*VISA ON ARRIVAL/gi, 'تأشيرة إلكترونية - عند الوصول')
                .replace(/ETA\s*-\s*VISA ON ARRIVAL/gi, 'تصريح سفر - عند الوصول')
                .replace(/VISA ON ARRIVAL\s*\(EAM\)/gi, 'تأشيرة عند الوصول')
                .replace(/VISA ON ARRIVAL/gi, 'تأشيرة عند الوصول')
                .replace(/EVISA\s*\/\s*VOA/gi, 'تأشيرة إلكترونية / عند الوصول')
                .replace(/ETA\s*\/\s*VOA/gi, 'تصريح سفر / عند الوصول')
                .replace(/TOURIST REGISTRATION/gi, 'تسجيل سياحي')
                .replace(/TOURIST CARD/gi, 'بطاقة سياحية')
                .replace(/PRE-ENROLLMENT/gi, 'تسجيل مسبق')
                .replace(/ARRIVAL CARD/gi, 'بطاقة وصول')
                .replace(/EVISITORS/gi, 'تأشيرة زائر إلكترونية')
                .replace(/E-TICKET/gi, 'تذكرة إلكترونية')
                .replace(/VISA-FREE/gi, 'بدون تأشيرة')
                .replace(/VISA REQUIRED/gi, 'تأشيرة مطلوبة')
                .replace(/EVISA/gi, 'تأشيرة إلكترونية')
                .replace(/\bVOA\b/gi, 'عند الوصول')
                .replace(/\bETA\b/gi, 'تصريح سفر')
                .replace(/TRUMP BAN/gi, 'قيود سفر');
            if (typeof window.localizeNumbers === 'function') s = window.localizeNumbers(s, 'ar');
            return s;
        }
        if (l === 'fa') {
            s = s
                .replace(/EVISA\s*-\s*VISA ON ARRIVAL/gi, 'ویزای الکترونیکی - فرودگاهی')
                .replace(/ETA\s*-\s*VISA ON ARRIVAL/gi, 'مجوز سفر - فرودگاهی')
                .replace(/VISA ON ARRIVAL\s*\(EAM\)/gi, 'ویزای فرودگاهی')
                .replace(/VISA ON ARRIVAL/gi, 'ویزای فرودگاهی')
                .replace(/EVISA\s*\/\s*VOA/gi, 'ویزای الکترونیکی / فرودگاهی')
                .replace(/ETA\s*\/\s*VOA/gi, 'مجوز سفر / فرودگاهی')
                .replace(/TOURIST REGISTRATION/gi, 'ثبت‌نام گردشگری')
                .replace(/TOURIST CARD/gi, 'کارت گردشگری')
                .replace(/PRE-ENROLLMENT/gi, 'پیش‌ثبت‌نام')
                .replace(/ARRIVAL CARD/gi, 'کارت ورود')
                .replace(/EVISITORS/gi, 'ویزای بازدید الکترونیکی')
                .replace(/E-TICKET/gi, 'بلیت الکترونیکی')
                .replace(/VISA-FREE/gi, 'بدون ویزا')
                .replace(/VISA REQUIRED/gi, 'نیاز به ویزا')
                .replace(/EVISA/gi, 'ویزای الکترونیکی')
                .replace(/\bVOA\b/gi, 'ویزای فرودگاهی')
                .replace(/\bETA\b/gi, 'مجوز سفر')
                .replace(/TRUMP BAN/gi, 'محدودیت سفر');
            if (typeof window.localizeNumbers === 'function') s = window.localizeNumbers(s, 'fa');
            return s;
        }
        if (l === 'zh') {
            return s
                .replace(/EVISA\s*-\s*VISA ON ARRIVAL/gi, '电子签 / 落地签')
                .replace(/ETA\s*-\s*VISA ON ARRIVAL/gi, '电子许可 / 落地签')
                .replace(/VISA ON ARRIVAL\s*\(EAM\)/gi, '落地签')
                .replace(/VISA ON ARRIVAL/gi, '落地签')
                .replace(/EVISA\s*\/\s*VOA/gi, '电子签 / 落地签')
                .replace(/ETA\s*\/\s*VOA/gi, '电子许可 / 落地签')
                .replace(/TOURIST REGISTRATION/gi, '入境旅游登记')
                .replace(/TOURIST CARD/gi, '旅游入境卡')
                .replace(/PRE-ENROLLMENT/gi, '行前预登记')
                .replace(/ARRIVAL CARD/gi, '入境卡')
                .replace(/EVISITORS/gi, '电子访客签')
                .replace(/E-TICKET/gi, '电子入境单')
                .replace(/VISA-FREE/gi, '免签')
                .replace(/VISA REQUIRED/gi, '需签证')
                .replace(/EVISA/gi, '电子签')
                .replace(/\bVOA\b/gi, '落地签')
                .replace(/\bETA\b/gi, '电子许可')
                .replace(/TRUMP BAN/gi, '入境限制');
        }
        return s;
    };
    // === END SG_GEO_I18N ===

    // Immediate early execution: ensure document lang and dir strictly align with URL path
    (function syncDocEarly() {
        try {
            var path = (window.location && window.location.pathname) ? window.location.pathname : '';
            var segs = path.split('/').filter(Boolean);
            var first = segs.length > 0 ? segs[0].toLowerCase() : '';
            if (first === 'ar' || first === 'fa') {
                document.documentElement.dir = 'rtl';
                document.documentElement.lang = first;
            } else if (first === 'zh') {
                document.documentElement.dir = 'ltr';
                document.documentElement.lang = 'zh';
            } else {
                document.documentElement.dir = 'ltr';
                document.documentElement.lang = 'en';
                document.documentElement.classList.remove('i18n-pending');
            }
        } catch (e) {}
    })();

    function normalizeLang(lang) {
        if (!lang) return 'en';
        var l = String(lang).toLowerCase().trim();
        if (l === 'ar' || l === 'arabic') return 'ar';
        if (l === 'fa' || l === 'persian') return 'fa';
        if (l === 'zh' || l === 'chinese' || l === 'zh-hans' || l === 'zh-cn') return 'zh';
        return 'en';
    }

    function getInitialLang() {
        // 1. Check clean path prefix: /ar/, /fa/, /zh/, /en/
        var pathname = (window.location && window.location.pathname) ? window.location.pathname : '';
        var segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0) {
            var first = segments[0].toLowerCase();
            if (first === 'ar' || first === 'fa' || first === 'zh' || first === 'en') {
                return normalizeLang(first);
            }
        }

        // 2. Check query param: ?lang=ar / ?lang=fa / ?lang=zh (e.g. passed from dashboard iframe or manual test)
        var urlParams = new URLSearchParams(window.location.search);
        var urlLang = urlParams.get('lang');
        if (urlLang) {
            return normalizeLang(urlLang);
        }

        // 3. Inside CMS editor / admin preview iframe: check stored preference
        var inIframe = false;
        try { inIframe = (window.self !== window.top); } catch (e) { inIframe = true; }
        var isEditor = inIframe || (window.location.search && (window.location.search.indexOf('cms_editor') !== -1 || window.location.search.indexOf('cms_preview') !== -1));
        if (isEditor) {
            try {
                var stored = localStorage.getItem('sharif_lang') || localStorage.getItem('sharif_preferred_lang');
                if (stored && ['ar', 'fa', 'zh', 'en'].indexOf(stored.toLowerCase().trim()) !== -1) {
                    return normalizeLang(stored);
                }
            } catch (e) {}
        }

        // 4. On live public site: any page without /ar/, /fa/, /zh/ prefix is strictly English
        return 'en';
    }

    var currentLang = getInitialLang();
    var translationsCache = {};
    var isTranslating = false;

    window.setLanguage = function (lang) {
        if (!lang) return;
        currentLang = normalizeLang(lang);
        try {
            localStorage.setItem('sharif_lang', currentLang);
            localStorage.setItem('sharif_preferred_lang', currentLang);
        } catch (e) {}
    };

    var LANG_CONFIG = {
        'en': { code: 'en', dir: 'ltr', label: 'EN', badge: 'EN', name: 'English' },
        'ar': { code: 'ar', dir: 'rtl', label: 'العربية', badge: 'AR', name: 'Arabic' },
        'fa': { code: 'fa', dir: 'rtl', label: 'فارسی', badge: 'FA', name: 'Persian' },
        'zh': { code: 'zh', dir: 'ltr', label: '中文', badge: 'ZH', name: 'Chinese' }
    };

    var ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    var PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

    function localizeNumbers(str, lang) {
        if (!str && str !== 0) return '';
        str = String(str);
        if (lang === 'ar') {
            return str.replace(/[0-9]/g, function (d) { return ARABIC_DIGITS[+d]; });
        }
        if (lang === 'fa') {
            return str.replace(/[0-9]/g, function (d) { return PERSIAN_DIGITS[+d]; });
        }
        // Normalize back to Western digits for EN and ZH
        return str
            .replace(/[٠-٩]/g, function (d) { return ARABIC_DIGITS.indexOf(d); })
            .replace(/[۰-۹]/g, function (d) { return PERSIAN_DIGITS.indexOf(d); });
    }

    function decodeHtmlEntities(str) {
        if (!str || typeof str !== 'string') return str;
        if (str.indexOf('&') === -1) return str;
        var decoded = str;
        while (decoded.indexOf('&amp;') !== -1) {
            decoded = decoded.replace(/&amp;/g, '&');
        }
        return decoded
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&apos;/g, "'")
            .replace(/&#38;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>');
    }
    window.decodeHtmlEntities = decodeHtmlEntities;

    function isMojibakeString(str) {
        if (!str || typeof str !== 'string') return false;
        if (/[\u2500-\u259F\uFFFD]|ΓÇ[ôöòóõô–•]|\\u0026amp;/i.test(str)) return true;
        // Detect Windows-1252 / ISO-8859-1 Mojibake of UTF-8 multi-byte sequences (Chinese, Arabic, Persian)
        if (/(?:æ[•™\x80-\xFF]|è[‚²¯¢¿Ž°\x80-\xFF]|å[’¨ˆ°«\x80-\xFF]|ç[º»\x80-\xFF]|é[\x80-\xFF]|ä[\x80-\xFF])/.test(str)) {
            if (!/[\u4E00-\u9FFF]/.test(str)) return true;
        }
        if (/[äåæçèéêëìíîï][\u0080-\u00FF\u201A-\u2026\u2018-\u201D\u2122\u0152\u0153\u0160\u0161\u0178\u017E\u02C6\u02DC]/.test(str)) {
            if (!/[\u4E00-\u9FFF]/.test(str)) return true;
        }
        if (/[ØÙ][\u0080-\u00FF]/.test(str)) {
            if (!/[\u0600-\u06FF]/.test(str)) return true;
        }
        if (/(?:O\s*U,|AE\+|[A-Za-z]\s*[¿Ž°ˆ¬¢]|A["”][A-Za-z"”]+|É«)/.test(str)) return true;
        return false;
    }
    window.isMojibakeString = isMojibakeString;

    function hasAnyMojibake(val) {
        if (typeof val === 'string') return isMojibakeString(val);
        if (Array.isArray(val)) return val.some(hasAnyMojibake);
        if (val && typeof val === 'object') return Object.values(val).some(hasAnyMojibake);
        return false;
    }
    window.hasAnyMojibake = hasAnyMojibake;

    window.localizeNumbers = function (str, lang) {
        return localizeNumbers(str, lang || currentLang);
    };

    window.getCurrentLanguage = function () {
        return currentLang || getInitialLang();
    };

    window.getTranslation = function (keyPath, lang) {
        var l = normalizeLang(lang || currentLang);
        if (hasSsrOverride(keyPath, l)) {
            return window.SGCMS_SSR_OVERRIDES[keyPath];
        }
        var data = translationsCache[l];
        if (!data) return null;
        return getNestedValue(data, keyPath);
    };

    window.applyTranslationsToElement = function (container, lang) {
        if (!container) return;
        var l = normalizeLang(lang || currentLang);
        var data = translationsCache[l];
        if (!data) return;

        container.querySelectorAll('[data-i18n]').forEach(function (el) {
            var key = el.getAttribute('data-i18n');
            if (hasSsrOverride(key, l)) return;
            var val = getNestedValue(data, key);
            if (l === 'fa' && key === 'nav.blog') {
                val = 'بلاگ';
            }
            if (val !== null && val !== undefined) {
                if (isMojibakeString(val)) return; // Never render mojibake strings!
                var localized = (l === 'ar' || l === 'fa') ? localizeNumbers(val, l) : val;
                el.textContent = decodeHtmlEntities(localized);
            }
        });

        container.querySelectorAll('[data-i18n-html]').forEach(function (el) {
            var key = el.getAttribute('data-i18n-html');
            if (hasSsrOverride(key, l)) return;
            var val = getNestedValue(data, key);
            if (val !== null && val !== undefined) {
                if (isMojibakeString(val)) return; // Never render mojibake strings!
                el.innerHTML = val;
            }
        });
    };



    function getNestedValue(obj, keyPath) {
        if (!obj || !keyPath) return null;
        var parts = keyPath.split('.');
        var curr = obj;
        for (var i = 0; i < parts.length; i++) {
            if (curr && typeof curr === 'object' && parts[i] in curr) {
                curr = curr[parts[i]];
            } else {
                return null;
            }
        }
        return curr;
    }

    function deepMerge(target, source) {
        if (!source) return target;
        for (var key in source) {
            if (Object.prototype.hasOwnProperty.call(source, key)) {
                if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                    if (!target[key] || typeof target[key] !== 'object') {
                        target[key] = {};
                    }
                    deepMerge(target[key], source[key]);
                } else {
                    target[key] = source[key];
                }
            }
        }
        return target;
    }

    function getCandidateUrls(lang) {
        var path = (window.location && window.location.pathname) ? window.location.pathname : '';
        var href = (window.location && window.location.href) ? window.location.href : '';
        var isSub = (path.includes('/') && path.split('/').filter(Boolean).length > 1) ||
                    href.includes('/eligibilitychecker') ||
                    href.includes('/privacypolicy/') ||
                    href.includes('/cookiepolicy/') ||
                    href.includes('/termsofuse/') ||
                    href.includes('/citizenship/') ||
                    href.includes('/realestate/') ||
                    href.includes('/contact/') ||
                    href.includes('/about/') ||
                    href.includes('/programs/');

        var isFileProto = window.location && window.location.protocol === 'file:';
        if (!isFileProto && window.location && window.location.origin) {
            return [
                '/assets/locales/' + lang + '.json',
                '../assets/locales/' + lang + '.json',
                '../../assets/locales/' + lang + '.json',
                'assets/locales/' + lang + '.json'
            ];
        }

        if (isSub) {
            return [
                '../assets/locales/' + lang + '.json',
                '../../assets/locales/' + lang + '.json',
                '../../../assets/locales/' + lang + '.json',
                'assets/locales/' + lang + '.json',
                '/assets/locales/' + lang + '.json'
            ];
        } else {
            return [
                'assets/locales/' + lang + '.json',
                '../assets/locales/' + lang + '.json',
                '../../assets/locales/' + lang + '.json',
                '/assets/locales/' + lang + '.json'
            ];
        }
    }

    var I18N_VERSION = '20261020_v102_events';

    function loadTranslation(lang, callback) {
        var pathname = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : '';
        var href = (window.location && window.location.href) ? window.location.href.toLowerCase() : '';
        var isEligibilityChecker = pathname.includes('/eligibilitychecker') || href.includes('/eligibilitychecker');

        // Ensure memory cache has correct Persian blog wording
        if (translationsCache && translationsCache.fa && translationsCache.fa.nav && translationsCache.fa.nav.blog === 'وبلاگ') {
            translationsCache.fa.nav.blog = 'بلاگ';
        }

        // 1. If already loaded in memory and has deep content with NO mojibake
        if (translationsCache[lang] && (translationsCache[lang].pages || translationsCache[lang].nav)) {
            if (!hasAnyMojibake(translationsCache[lang])) {
                if (!isEligibilityChecker || (translationsCache[lang].pages && translationsCache[lang].pages.eligibilityChecker)) {
                    callback(translationsCache[lang]);
                    return;
                }
            } else {
                delete translationsCache[lang];
            }
        }

        // 2. Initialize from in-memory preloaded legal translations if available
        if (window.LEGAL_TRANSLATIONS && window.LEGAL_TRANSLATIONS[lang]) {
            translationsCache[lang] = deepMerge(translationsCache[lang] || {}, JSON.parse(JSON.stringify(window.LEGAL_TRANSLATIONS[lang])));
        }

        var storageKey = 'sharif_i18n_' + lang + '_' + I18N_VERSION;

        // Proactively clean any outdated cache, stale entries, or corrupted mojibake keys across localStorage
        try {
            for (var i = localStorage.length - 1; i >= 0; i--) {
                var k = localStorage.key(i);
                if (k && k.indexOf('sharif_i18n_') === 0) {
                    var rawVal = localStorage.getItem(k);
                    if (k !== storageKey || isMojibakeString(rawVal)) {
                        localStorage.removeItem(k);
                    }
                }
            }
        } catch (e) {}

        // 3. Check persistent localStorage cache for instant 0ms zero-network retrieval
        // Bypass stale browser cache when PHP SSR is active so published CMS edits show immediately
        try {
            var cachedJson = window.SGCMS_SSR_ACTIVE ? null : localStorage.getItem(storageKey);
            if (cachedJson) {
                var parsedData = JSON.parse(cachedJson);
                if (hasAnyMojibake(parsedData)) {
                    // Stale cache contains mojibake: discard and purge immediately!
                    try { localStorage.removeItem(storageKey); } catch (e) {}
                    parsedData = null;
                } else {
                    if (parsedData && parsedData.nav && parsedData.nav.blog === 'وبلاگ' && !hasSsrOverride('nav.blog', lang)) {
                        parsedData.nav.blog = 'بلاگ';
                    }
                    if (isEligibilityChecker && (!parsedData.pages || !parsedData.pages.eligibilityChecker)) {
                        // Stale cache missing eligibility checker translations: discard and re-fetch fresh!
                    } else if (parsedData && (parsedData.pages || parsedData.nav || parsedData.services || parsedData.footer)) {
                        translationsCache[lang] = deepMerge(translationsCache[lang] || {}, parsedData);
                        window.translationsCache = translationsCache;
                        callback(translationsCache[lang]);
                        return; // Return immediately from browser storage!
                    }
                }
            }
        } catch (e) {
            // Storage access blocked or parsing error; continue to fetch
        }

        // When running under file:// protocol (local file test), fetch() is blocked by CORS policy.
        // If we have bundled translations, apply them immediately.
        var isFileProto = window.location && window.location.protocol === 'file:';
        if (isFileProto && translationsCache[lang]) {
            window.translationsCache = translationsCache;
            callback(translationsCache[lang]);
            return;
        }

        var candidates = getCandidateUrls(lang);
        var index = 0;

        function tryNext() {
            if (index >= candidates.length) {
                if (translationsCache[lang]) {
                    window.translationsCache = translationsCache;
                    callback(translationsCache[lang]);
                    return;
                }
                console.error('[i18n] Failed to load locale for ' + lang + ' from all candidates.');
                // Safety: remove pending class if load fails
                document.documentElement.classList.remove('i18n-pending');
                return;
            }
            var url = candidates[index++];
            var fetchUrl = url + (url.indexOf('?') === -1 ? '?v=' + I18N_VERSION : '&v=' + I18N_VERSION);
            // Allow browser caching instead of forcing uncached roundtrip on every page
            fetch(fetchUrl + '&_=' + Date.now(), { cache: 'no-store' })
                .then(function (res) {
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.json();
                })
                .then(function (data) {
                    translationsCache[lang] = deepMerge(translationsCache[lang] || {}, data);
                    window.translationsCache = translationsCache;

                    // Save to localStorage for instant subsequent loads
                    try {
                        // Purge old versions of this language to keep storage tidy
                        for (var i = localStorage.length - 1; i >= 0; i--) {
                            var k = localStorage.key(i);
                            if (k && k.indexOf('sharif_i18n_' + lang) === 0 && k !== storageKey) {
                                localStorage.removeItem(k);
                            }
                        }
                        localStorage.setItem(storageKey, JSON.stringify(translationsCache[lang]));
                    } catch (err) {
                        // In case of quota limit or private mode, gracefully continue
                    }

                    callback(translationsCache[lang]);
                })
                .catch(function () {
                    tryNext();
                });
        }

        tryNext();
    }

    function getCleanCurrentPath() {
        var pathname = (window.location && window.location.pathname) ? window.location.pathname : '/';
        // Strip trailing index.html / index.htm from pathname
        pathname = pathname.replace(/\/index\.html?$/i, '/');
        var segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && ['ar', 'fa', 'zh', 'en'].indexOf(segments[0].toLowerCase()) !== -1) {
            segments.shift();
        }
        if (segments.length > 0 && /^index\.html?$/i.test(segments[segments.length - 1])) {
            segments.pop();
        }
        return segments.length > 0 ? '/' + segments.join('/') + '/' : '/';
    }

    function getPreservedSearchAndHash() {
        var search = (window.location && window.location.search) ? window.location.search : '';
        if (search) {
            try {
                var params = new URLSearchParams(search);
                params.delete('lang');
                var str = params.toString();
                search = str ? ('?' + str) : '';
            } catch (e) {}
        }
        var hash = (window.location && window.location.hash) ? window.location.hash : '';
        return search + hash;
    }

    function updateLanguageSwitcherHrefs() {
        var cleanPath = getCleanCurrentPath();
        var suffix = getPreservedSearchAndHash();
        var links = document.querySelectorAll('.lang-option, .mobile-lang-option, .sg-drawer-lang-btn, .sg-lang-link, [data-lang]');
        links.forEach(function (el) {
            var l = normalizeLang(el.getAttribute('data-lang'));
            var targetUrl = ((l === 'en') ? cleanPath : ('/' + l + (cleanPath === '/' ? '/' : cleanPath))) + suffix;
            if (el.tagName && el.tagName.toLowerCase() === 'a') {
                el.setAttribute('href', targetUrl);
            }
        });
    }
    window.updateLanguageSwitcherHrefs = updateLanguageSwitcherHrefs;

    function localizeInternalLinks(lang) {
        var isLang = (lang === 'ar' || lang === 'fa' || lang === 'zh');
        var links = document.querySelectorAll('a[href^="/"]');
        links.forEach(function (a) {
            // Guard: NEVER rewrite language switcher buttons or dropdown items!
            if (a.hasAttribute('data-lang') ||
                a.classList.contains('lang-option') ||
                a.classList.contains('mobile-lang-option') ||
                a.classList.contains('sg-drawer-lang-btn') ||
                a.classList.contains('sg-lang-link') ||
                a.closest('.lang-switcher-wrapper, #lang-dropdown-menu, .mobile-lang-grid, .sg-lang-wrap, #sgLangMenu, .sg-drawer-langs, #sgDrawer')) {
                return;
            }

            var href = a.getAttribute('href');
            if (!href || href.startsWith('//')) return;
            // Exclude static assets, admin, api, anchor hashes, files with extensions
            if (href.startsWith('/assets/') || href.startsWith('/admin/') || href.startsWith('/api/')) return;
            if (/\.(webp|jpg|jpeg|png|gif|svg|ico|css|js|json|xml|pdf|mp4|bat|ps1)$/i.test(href)) return;
            if (href.startsWith('/#')) return;

            // Strip existing language prefix if any
            var clean = href.replace(/^\/(ar|fa|zh|en)(\/|$)/, '/');
            if (!clean.startsWith('/')) clean = '/' + clean;

            if (isLang) {
                var localizedHref = '/' + lang + (clean === '/' ? '/' : clean);
                a.setAttribute('href', localizedHref);
            } else {
                a.setAttribute('href', clean);
            }
        });
    }

    function updateLanguageUI(lang) {
        var cfg = LANG_CONFIG[lang] || LANG_CONFIG['en'];

        // Update active desktop button label
        var labelEl = document.getElementById('current-lang-text');
        if (labelEl) {
            labelEl.textContent = cfg.label;
        }

        // Update desktop dropdown menu active classes & links
        document.querySelectorAll('.lang-option').forEach(function (opt) {
            var optLang = normalizeLang(opt.getAttribute('data-lang'));
            if (optLang === lang) {
                opt.classList.add('active-lang');
            } else {
                opt.classList.remove('active-lang');
            }
        });

        // Update mobile menu buttons active classes & links
        document.querySelectorAll('.mobile-lang-option').forEach(function (btn) {
            var btnLang = normalizeLang(btn.getAttribute('data-lang'));
            if (btnLang === lang) {
                btn.classList.add('active-lang');
            } else {
                btn.classList.remove('active-lang');
            }
        });

        updateLanguageSwitcherHrefs();
    }

    // Safe full DOM text node digit localization
    function localizeDomNumbers(lang) {
        if (!document.body || typeof document.createTreeWalker !== 'function') return;
        var filterReject = (typeof NodeFilter !== 'undefined' && NodeFilter.FILTER_REJECT) ? NodeFilter.FILTER_REJECT : 2;
        var filterAccept = (typeof NodeFilter !== 'undefined' && NodeFilter.FILTER_ACCEPT) ? NodeFilter.FILTER_ACCEPT : 1;
        var showText = (typeof NodeFilter !== 'undefined' && NodeFilter.SHOW_TEXT) ? NodeFilter.SHOW_TEXT : 4;

        var walker = document.createTreeWalker(
            document.body,
            showText,
            {
                acceptNode: function (node) {
                    var parent = node.parentElement;
                    if (!parent) return filterReject;
                    var tag = (parent.tagName || '').toLowerCase();
                    if (tag === 'script' || tag === 'style' || tag === 'code' || tag === 'pre' || tag === 'noscript') {
                        return filterReject;
                    }
                    if (parent.closest && parent.closest('i, svg, .fa, [class*="fa-"], a[href^="tel:"], [data-no-localize], input[type="tel"], .custom-select-wrapper, .selected-country-span, [dir="ltr"], script, style, img, picture, video, figure')) {
                        return filterReject;
                    }
                    return filterAccept;
                }
            },
            false
        );

        var node;
        var nodesToUpdate = [];
        while ((node = walker.nextNode())) {
            if (/[0-9٠-٩۰-۹]/.test(node.nodeValue)) {
                nodesToUpdate.push(node);
            }
        }

        nodesToUpdate.forEach(function (n) {
            n.nodeValue = localizeNumbers(n.nodeValue, lang);
        });
    }

    // Number localization for stats counters & numbers in text
    function applyNumberLocalization(lang) {
        // 1. Localize all counter elements
        document.querySelectorAll('.counter-value, .counter-val, .counter-element, [data-target]').forEach(function (el) {
            var currentText = el.textContent.trim();
            if (currentText) {
                el.textContent = localizeNumbers(currentText, lang);
            }
        });

        // 2. Localize specific number-carrying elements if marked
        document.querySelectorAll('[data-i18n-number]').forEach(function (el) {
            var currentText = el.textContent.trim();
            if (currentText) {
                el.textContent = localizeNumbers(currentText, lang);
            }
        });

        // 3. Localize all numbers across entire DOM text nodes
        localizeDomNumbers(lang);
    }

    var PREFERRED_LANG_MAP = {
        'english': { 'en': 'English', 'ar': 'الإنجليزية', 'fa': 'انگلیسی', 'zh': '英语' },
        'arabic': { 'en': 'Arabic', 'ar': 'العربية', 'fa': 'عربی', 'zh': '阿拉伯语' },
        'russian': { 'en': 'Russian', 'ar': 'الروسية', 'fa': 'روسی', 'zh': '俄语' },
        'french': { 'en': 'French', 'ar': 'الفرنسية', 'fa': 'فرانسوی', 'zh': '法语' },
        'hindi': { 'en': 'Hindi', 'ar': 'الهندية', 'fa': 'هندی', 'zh': '印地语' },
        'urdu': { 'en': 'Urdu', 'ar': 'الأردية', 'fa': 'اردو', 'zh': '乌尔都语' },
        'farsi': { 'en': 'Persian (Farsi)', 'ar': 'الفارسية', 'fa': 'فارسی', 'zh': '波斯语' },
        'chinese': { 'en': 'Chinese', 'ar': 'الصينية', 'fa': 'چینی', 'zh': '中文' },
        'spanish': { 'en': 'Spanish', 'ar': 'الإسبانية', 'fa': 'اسپانیایی', 'zh': '西班牙语' }
    };

    var METHOD_OPTIONS_MAP = {
        'phone': { 'en': 'Phone Call', 'ar': 'اتصال هاتفي', 'fa': 'تماس تلفنی', 'zh': '电话沟通' },
        'whatsapp': { 'en': 'WhatsApp', 'ar': 'واتساب', 'fa': 'واتس‌اپ', 'zh': '即时通讯' },
        'zoom': { 'en': 'Video Call', 'ar': 'مكالمة فيديو', 'fa': 'تماس تصویری', 'zh': '视频通话' }
    };

    var FORM_PLACEHOLDER_MAP = {
        'firstName': {
            'en': 'John',
            'ar': 'الاسم الأول',
            'fa': 'نام کوچک',
            'zh': '名'
        },
        'lastName': {
            'en': 'Doe',
            'ar': 'اسم العائلة',
            'fa': 'نام خانوادگی',
            'zh': '姓'
        },
        'address': {
            'en': 'Suite, Tower, City, Country',
            'ar': 'الجناح، البرج، المدينة، الدولة',
            'fa': 'ساختمان، شهر، کشور',
            'zh': '套房、大厦、城市、国家'
        },
        'notes': {
            'en': 'Detail any specific family parameters',
            'ar': 'تفاصيل متطلبات العائلة أو أي استفسار خاص...',
            'fa': 'جزئیات شرایط خانواده یا یادداشت‌های خاص...',
            'zh': '填写您的具体家庭需求或咨询细节...'
        }
    };

    var TIMEZONE_FIRST_OPTION = {
        'en': 'Select Time Zone',
        'ar': 'اختر المنطقة الزمنية',
        'fa': 'انتخاب منطقه زمانی',
        'zh': '请选择时区'
    };

    var SELECT_PROGRAM_FIRST_OPTION = {
        'en': 'Select Option',
        'ar': 'اختر البرنامج',
        'fa': 'انتخاب برنامه',
        'zh': '请选择项目'
    };

    var SELECT_SUBPROGRAM_FIRST_OPTION = {
        'en': 'Select Sub-Program',
        'ar': 'اختر المسار الفرعي',
        'fa': 'انتخاب زیربرنامه',
        'zh': '请选择子项目'
    };

    var TARGET_PROGRAM_OPTIONS_MAP = {
        'citizenship': {
            'en': 'Citizenship By Investment',
            'ar': 'الجنسية عن طريق الاستثمار',
            'fa': 'شهروندی از طریق سرمایه‌گذاری',
            'zh': '投资入籍（第二护照）'
        },
        'residency': {
            'en': 'Residency By Investment',
            'ar': 'الإقامة عن طريق الاستثمار',
            'fa': 'اقامت از طریق سرمایه‌گذاری',
            'zh': '投资居留（黄金签证）'
        },
        'real-estate': {
            'en': 'Real Estate',
            'ar': 'الاستثمار العقاري',
            'fa': 'سرمایه‌گذاری املاک',
            'zh': '海外高端房产投资'
        },
        'education': {
            'en': 'Educational Advisory',
            'ar': 'الاستشارات التعليمية',
            'fa': 'مشاوره تحصیلی',
            'zh': '国际名校教育咨询'
        }
    };

    var FORM_LABELS_MAP = {
        'firstName': {
            'en': 'First Name',
            'ar': 'الاسم الأول',
            'fa': 'نام کوچک',
            'zh': '名',
            required: true
        },
        'lastName': {
            'en': 'Last Name',
            'ar': 'اسم العائلة',
            'fa': 'نام خانوادگی',
            'zh': '姓',
            required: true
        },
        'fullName': {
            'en': 'Full Name',
            'ar': 'الاسم الكامل',
            'fa': 'نام و نام خانوادگی',
            'zh': '姓名',
            required: true
        },
        'name': {
            'en': 'Full Name',
            'ar': 'الاسم الكامل',
            'fa': 'نام و نام خانوادگی',
            'zh': '姓名',
            required: true
        },
        'email': {
            'en': 'Email Address',
            'ar': 'البريد الإلكتروني',
            'fa': 'آدرس ایمیل',
            'zh': '电子邮箱',
            required: true
        },
        'phone': {
            'en': 'Phone Number',
            'ar': 'رقم الهاتف',
            'fa': 'شماره تماس',
            'zh': '联系电话',
            required: true
        },
        'targetProgram': {
            'en': 'Program of Choice',
            'ar': 'البرنامج المطلوب',
            'fa': 'انتخاب برنامه',
            'zh': '意向申请项目',
            required: true
        },
        'subProgram': {
            'en': 'Sub-Program Pathway',
            'ar': 'المسار الفرعي',
            'fa': 'انتخاب زیربرنامه',
            'zh': '细分通道选项',
            required: true
        },
        'preferredLanguage': {
            'en': 'Preferred Language',
            'ar': 'لغة التواصل المفضلة',
            'fa': 'زبان مورد نظر',
            'zh': '首选沟通语言',
            required: true
        },
        'preferredDate': {
            'en': 'Preferred Date',
            'ar': 'التاريخ المفضل',
            'fa': 'تاریخ پیشنهادی',
            'zh': '期望沟通日期',
            required: true
        },
        'preferredMethod': {
            'en': 'Preferred Method',
            'ar': 'طريقة التواصل المفضلة',
            'fa': 'روش تماس ترجیحی',
            'zh': '首选联系方式',
            required: true
        },
        'timezone': {
            'en': 'Time Zone',
            'ar': 'المنطقة الزمنية',
            'fa': 'منطقه زمانی',
            'zh': '所在时区',
            required: true
        },
        'address': {
            'en': 'Corporate Physical Address (Optional)',
            'ar': 'العنوان الفعلي للشركة (اختياري)',
            'fa': 'نشانی فیزیکی شرکت (اختیاری)',
            'zh': '公司办公地址（选填）',
            required: false
        },
        'notes': {
            'en': 'Confidential notes (Optional)',
            'ar': 'ملاحظات وتفاصيل سرية (اختياري)',
            'fa': 'یادداشت‌ها و توضیحات محرمانه (اختیاری)',
            'zh': '保密咨询备注与需求（选填）',
            required: false
        }
    };

    var TIMEZONE_OPTIONS_MAP = {
        'UTC-12:00': {
            'en': 'UTC-12:00 (Baker Island)',
            'ar': 'UTC-12:00 (جزيرة بيكر)',
            'fa': 'UTC-12:00 (جزیره بیکر)',
            'zh': 'UTC-12:00 (贝克岛)'
        },
        'UTC-11:00': {
            'en': 'UTC-11:00 (American Samoa, Niue)',
            'ar': 'UTC-11:00 (ساموا الأمريكية، نييوي)',
            'fa': 'UTC-11:00 (ساموآی آمریکا، نیووی)',
            'zh': 'UTC-11:00 (美属萨摩亚、纽埃)'
        },
        'UTC-10:00': {
            'en': 'UTC-10:00 (Hawaii, Cook Islands)',
            'ar': 'UTC-10:00 (هاواي، جزر كوك)',
            'fa': 'UTC-10:00 (هاوایی، جزایر کوک)',
            'zh': 'UTC-10:00 (夏威夷、库克群岛)'
        },
        'UTC-09:30': {
            'en': 'UTC-09:30 (Marquesas Islands)',
            'ar': 'UTC-09:30 (جزر ماركيساس)',
            'fa': 'UTC-09:30 (جزایر مارکیز)',
            'zh': 'UTC-09:30 (马克萨斯群岛)'
        },
        'UTC-09:00': {
            'en': 'UTC-09:00 (Alaska)',
            'ar': 'UTC-09:00 (ألاسكا)',
            'fa': 'UTC-09:00 (آلاسکا)',
            'zh': 'UTC-09:00 (阿拉斯加)'
        },
        'UTC-08:00': {
            'en': 'UTC-08:00 (Pacific Time - US/Canada, Los Angeles)',
            'ar': 'UTC-08:00 (توقيت المحيط الهادئ - لوس أنجلوس)',
            'fa': 'UTC-08:00 (زمان اقیانوس آرام - لس آنجلس)',
            'zh': 'UTC-08:00 (太平洋时间 - 洛杉矶)'
        },
        'UTC-07:00': {
            'en': 'UTC-07:00 (Mountain Time - US/Canada, Denver)',
            'ar': 'UTC-07:00 (التوقيت الجبلي - دنفر)',
            'fa': 'UTC-07:00 (زمان کوهستانی - دنور)',
            'zh': 'UTC-07:00 (山地时间 - 丹佛)'
        },
        'UTC-06:00': {
            'en': 'UTC-06:00 (Central Time - US/Canada, Mexico City)',
            'ar': 'UTC-06:00 (التوقيت المركزي - مكسيكو سيتي)',
            'fa': 'UTC-06:00 (زمان مرکزی - مکزیکوسیتی)',
            'zh': 'UTC-06:00 (中部时间 - 墨西哥城)'
        },
        'UTC-05:00': {
            'en': 'UTC-05:00 (Eastern Time - US/Canada, New York)',
            'ar': 'UTC-05:00 (التوقيت الشرقي - نيويورك)',
            'fa': 'UTC-05:00 (زمان شرقی - نیویورک)',
            'zh': 'UTC-05:00 (东部时间 - 纽约)'
        },
        'UTC-04:00': {
            'en': 'UTC-04:00 (Atlantic Time - Canada, Santiago)',
            'ar': 'UTC-04:00 (توقيت الأطلسي - سانتياغو)',
            'fa': 'UTC-04:00 (زمان اقیانوس اطلس - سانتیاگو)',
            'zh': 'UTC-04:00 (大西洋时间 - 圣地亚哥)'
        },
        'UTC-03:30': {
            'en': 'UTC-03:30 (Newfoundland)',
            'ar': 'UTC-03:30 (نيوفاوندلاند)',
            'fa': 'UTC-03:30 (نیوفاندلند)',
            'zh': 'UTC-03:30 (纽芬兰)'
        },
        'UTC-03:00': {
            'en': 'UTC-03:00 (Buenos Aires, Brasilia)',
            'ar': 'UTC-03:00 (بوينس آيرس، برازيليا)',
            'fa': 'UTC-03:00 (بوئنوس آیرس، برازیلیا)',
            'zh': 'UTC-03:00 (布宜诺斯艾利斯、巴西利亚)'
        },
        'UTC-02:00': {
            'en': 'UTC-02:00 (South Georgia/Sandwich Islands)',
            'ar': 'UTC-02:00 (جورجيا الجنوبية)',
            'fa': 'UTC-02:00 (جورجیای جنوبی)',
            'zh': 'UTC-02:00 (南乔治亚岛)'
        },
        'UTC-01:00': {
            'en': 'UTC-01:00 (Azores, Cape Verde)',
            'ar': 'UTC-01:00 (جزر الأزور، الرأس الأخضر)',
            'fa': 'UTC-01:00 (آزور، کیپ ورد)',
            'zh': 'UTC-01:00 (亚速尔群岛、佛得角)'
        },
        'UTC+00:00': {
            'en': 'UTC+00:00 (GMT / London, Lisbon, Casablanca)',
            'ar': 'UTC+00:00 (غرينتش / لندن، لشبونة، الدار البيضاء)',
            'fa': 'UTC+00:00 (گرینویچ / لندن، لیسبون، کازابلانکا)',
            'zh': 'UTC+00:00 (格林威治 / 伦敦、里斯本、卡萨布兰卡)'
        },
        'UTC+01:00': {
            'en': 'UTC+01:00 (Central European Time - Paris, Berlin, Rome)',
            'ar': 'UTC+01:00 (توقيت وسط أوروبا - باريس، برلين، روما)',
            'fa': 'UTC+01:00 (زمان اروپای مرکزی - پاریس، برلین، رم)',
            'zh': 'UTC+01:00 (欧洲中部时间 - 巴黎、柏林、罗马)'
        },
        'UTC+02:00': {
            'en': 'UTC+02:00 (Eastern European Time - Cairo, Athens)',
            'ar': 'UTC+02:00 (توقيت شرق أوروبا - القاهرة، أثينا)',
            'fa': 'UTC+02:00 (زمان اروپای شرقی - قاهره، آتن)',
            'zh': 'UTC+02:00 (欧洲东部时间 - 开罗、雅典)'
        },
        'UTC+03:00': {
            'en': 'UTC+03:00 (Arabia & Turkey Time - Riyadh, Istanbul, Moscow)',
            'ar': 'UTC+03:00 (توقيت شبه الجزيرة العربية وتركيا - الرياض، إسطنبول، موسكو)',
            'fa': 'UTC+03:00 (زمان عربستان و ترکیه - ریاض، استانبول، مسکو)',
            'zh': 'UTC+03:00 (阿拉伯与土耳其时间 - 利雅得、伊斯坦布尔、莫斯科)'
        },
        'UTC+03:30': {
            'en': 'UTC+03:30 (Tehran)',
            'ar': 'UTC+03:30 (طهران)',
            'fa': 'UTC+03:30 (تهران)',
            'zh': 'UTC+03:30 (德黑兰)'
        },
        'UTC+04:00': {
            'en': 'UTC+04:00 (GST - Gulf Standard Time / Dubai, Abu Dhabi)',
            'ar': 'UTC+04:00 (توقيت الخليج / دبي، أبوظبي)',
            'fa': 'UTC+04:00 (زمان استاندارد خلیج / دبی، ابوظبی)',
            'zh': 'UTC+04:00（海湾标准时间 · 迪拜、阿布扎比）'
        },
        'UTC+04:30': {
            'en': 'UTC+04:30 (Kabul)',
            'ar': 'UTC+04:30 (كابول)',
            'fa': 'UTC+04:30 (کابل)',
            'zh': 'UTC+04:30 (喀布尔)'
        },
        'UTC+05:00': {
            'en': 'UTC+05:00 (Karachi, Tashkent)',
            'ar': 'UTC+05:00 (كراتشي، طشقند)',
            'fa': 'UTC+05:00 (کراچی، تاشکند)',
            'zh': 'UTC+05:00 (卡拉奇、塔什干)'
        },
        'UTC+05:30': {
            'en': 'UTC+05:30 (IST - Indian Standard Time / Mumbai, New Delhi)',
            'ar': 'UTC+05:30 (توقيت الهند القياسي / مومباي، نيودلهي)',
            'fa': 'UTC+05:30 (زمان استاندارد هند / بمبئی، دهلی نو)',
            'zh': 'UTC+05:30 (印度标准时间 / 孟买、新德里)'
        },
        'UTC+05:45': {
            'en': 'UTC+05:45 (Kathmandu)',
            'ar': 'UTC+05:45 (كاتماندو)',
            'fa': 'UTC+05:45 (کاتماندو)',
            'zh': 'UTC+05:45 (加德满都)'
        },
        'UTC+06:00': {
            'en': 'UTC+06:00 (Dhaka, Almaty)',
            'ar': 'UTC+06:00 (دكا، ألماتي)',
            'fa': 'UTC+06:00 (داکا، آلماتی)',
            'zh': 'UTC+06:00 (达卡、阿拉木图)'
        },
        'UTC+06:30': {
            'en': 'UTC+06:30 (Yangon)',
            'ar': 'UTC+06:30 (يانغون)',
            'fa': 'UTC+06:30 (یانگون)',
            'zh': 'UTC+06:30 (仰光)'
        },
        'UTC+07:00': {
            'en': 'UTC+07:00 (Bangkok, Jakarta, Hanoi)',
            'ar': 'UTC+07:00 (بانكوك، جاكرتا، هانوي)',
            'fa': 'UTC+07:00 (بانکوک، جاکارتا، هانوی)',
            'zh': 'UTC+07:00 (曼谷、雅加达、河内)'
        },
        'UTC+08:00': {
            'en': 'UTC+08:00 (Singapore, Beijing, Hong Kong)',
            'ar': 'UTC+08:00 (سنغافورة، بكين، هونغ كونغ)',
            'fa': 'UTC+08:00 (سنگاپور، پکن، هنگ‌کنگ)',
            'zh': 'UTC+08:00（北京时间 / 新加坡、香港）'
        },
        'UTC+08:45': {
            'en': 'UTC+08:45 (Eucla)',
            'ar': 'UTC+08:45 (يوكلا)',
            'fa': 'UTC+08:45 (یوکلا)',
            'zh': 'UTC+08:45 (尤克拉)'
        },
        'UTC+09:00': {
            'en': 'UTC+09:00 (Tokyo, Seoul)',
            'ar': 'UTC+09:00 (طوكيو، سيول)',
            'fa': 'UTC+09:00 (توکیو، سئول)',
            'zh': 'UTC+09:00 (东京、首尔)'
        },
        'UTC+09:30': {
            'en': 'UTC+09:30 (Adelaide, Darwin)',
            'ar': 'UTC+09:30 (أديلايد، داروين)',
            'fa': 'UTC+09:30 (آدلاید، داروین)',
            'zh': 'UTC+09:30 (阿德莱德、达尔文)'
        },
        'UTC+10:00': {
            'en': 'UTC+10:00 (Sydney, Melbourne, Guam)',
            'ar': 'UTC+10:00 (سيدني، ملبورن، غوام)',
            'fa': 'UTC+10:00 (سیدنی، ملبورن، گوام)',
            'zh': 'UTC+10:00 (悉尼、墨尔本、关岛)'
        },
        'UTC+10:30': {
            'en': 'UTC+10:30 (Lord Howe Island)',
            'ar': 'UTC+10:30 (جزيرة لورد هاو)',
            'fa': 'UTC+10:30 (جزیره لرد هاو)',
            'zh': 'UTC+10:30 (豪勋爵岛)'
        },
        'UTC+11:00': {
            'en': 'UTC+11:00 (Solomon Islands, Vanuatu)',
            'ar': 'UTC+11:00 (جزر سليمان، فانواتو)',
            'fa': 'UTC+11:00 (جزایر سلیمان، وانواتو)',
            'zh': 'UTC+11:00 (所罗门群岛、瓦努阿图)'
        },
        'UTC+12:00': {
            'en': 'UTC+12:00 (Auckland, Fiji)',
            'ar': 'UTC+12:00 (أوكلاند، فيجي)',
            'fa': 'UTC+12:00 (اوکلند، فیجی)',
            'zh': 'UTC+12:00 (奥克兰、斐济)'
        },
        'UTC+12:45': {
            'en': 'UTC+12:45 (Chatham Islands)',
            'ar': 'UTC+12:45 (جزر تشاتام)',
            'fa': 'UTC+12:45 (جزایر چاتام)',
            'zh': 'UTC+12:45 (查塔姆群岛)'
        },
        'UTC+13:00': {
            'en': 'UTC+13:00 (Samoa, Tonga)',
            'ar': 'UTC+13:00 (ساموا، تونغا)',
            'fa': 'UTC+13:00 (ساموآ، تونگا)',
            'zh': 'UTC+13:00 (萨摩亚、汤加)'
        },
        'UTC+14:00': {
            'en': 'UTC+14:00 (Line Islands, Kiribati)',
            'ar': 'UTC+14:00 (جزر لاين، كيريباتي)',
            'fa': 'UTC+14:00 (جزایر لاین، کیریباتی)',
            'zh': 'UTC+14:00 (莱恩群岛、基里巴斯)'
        }
    };

    var SUBMIT_BTN_MAP = {
        'en': 'Register Inquiry',
        'ar': 'تسجيل استفسار',
        'fa': 'ثبت درخواست',
        'zh': '提交咨询'
    };

    function findFieldLabel(el) {
        if (!el) return null;
        if (el.id) {
            var lbl = document.querySelector('label[for="' + el.id + '"]');
            if (lbl) return lbl;
        }
        var prev = el.previousElementSibling;
        while (prev) {
            if (prev.tagName && prev.tagName.toLowerCase() === 'label') return prev;
            prev = prev.previousElementSibling;
        }
        var parent = el.parentElement;
        if (parent) {
            var pPrev = parent.previousElementSibling;
            while (pPrev) {
                if (pPrev.tagName && pPrev.tagName.toLowerCase() === 'label') return pPrev;
                pPrev = pPrev.previousElementSibling;
            }
            var container = el.closest('div:not(.flex):not(.custom-select-wrapper)');
            if (container) {
                var cLbl = container.querySelector('label');
                if (cLbl) return cLbl;
            }
        }
        return null;
    }

    function hasSsrOverride(key, lang) {
        if (!key || !window.SGCMS_SSR_OVERRIDES || typeof window.SGCMS_SSR_OVERRIDES !== 'object') {
            return false;
        }
        if (window.SGCMS_SSR_LANG && lang && window.SGCMS_SSR_LANG !== lang) {
            return false;
        }
        return (
            Object.prototype.hasOwnProperty.call(window.SGCMS_SSR_OVERRIDES, key) &&
            window.SGCMS_SSR_OVERRIDES[key] !== null &&
            window.SGCMS_SSR_OVERRIDES[key] !== ''
        );
    }

    function translateConsultationForms(lang) {
        var curLang = lang || 'en';

        // 1. Form Labels
        for (var fKey in FORM_LABELS_MAP) {
            var cfg = FORM_LABELS_MAP[fKey];
            var fInputs = document.querySelectorAll(
                'input[name="' + fKey + '"], select[name="' + fKey + '"], textarea[name="' + fKey + '"]'
            );
            fInputs.forEach(function(inputEl) {
                if (inputEl.closest && inputEl.closest('#partnerForm')) return;
                var label = findFieldLabel(inputEl);
                if (label && !hasSsrOverride(label.getAttribute('data-i18n'), curLang)) {
                    var text = cfg[curLang] || cfg['en'];
                    if (cfg.required) {
                        label.innerHTML = text + ' <span class="text-red-500">*</span>';
                    } else {
                        label.textContent = text;
                    }
                }
            });
        }

        // 2. Preferred Language dropdown
        document.querySelectorAll('select[name="preferredLanguage"]').forEach(function(sel) {
            if (sel.closest && sel.closest('#partnerForm')) return;
            for (var i = 0; i < sel.options.length; i++) {
                var opt = sel.options[i];
                if (hasSsrOverride(opt.getAttribute('data-i18n'), curLang)) continue;
                var val = (opt.value || '').toLowerCase().trim();
                if (PREFERRED_LANG_MAP[val] && PREFERRED_LANG_MAP[val][curLang]) {
                    opt.textContent = PREFERRED_LANG_MAP[val][curLang];
                }
            }
        });

        // 3. Preferred Method dropdown
        document.querySelectorAll('select[name="preferredMethod"]').forEach(function(sel) {
            for (var i = 0; i < sel.options.length; i++) {
                var opt = sel.options[i];
                if (hasSsrOverride(opt.getAttribute('data-i18n'), curLang)) continue;
                var val = (opt.value || '').toLowerCase().trim();
                if (METHOD_OPTIONS_MAP[val] && METHOD_OPTIONS_MAP[val][curLang]) {
                    opt.textContent = METHOD_OPTIONS_MAP[val][curLang];
                }
            }
        });

        // 4. Timezone Select (Set dir="ltr" to prevent reversing UTC+04:00 into -UTC in RTL, and translate all options)
        document.querySelectorAll('select[name="timezone"], select[name="timeZone"], select#contact-timezone').forEach(function(sel) {
            sel.setAttribute('dir', 'ltr');
            for (var i = 0; i < sel.options.length; i++) {
                var opt = sel.options[i];
                if (hasSsrOverride(opt.getAttribute('data-i18n'), curLang)) continue;
                var val = (opt.value || '').trim();
                var tzKey = val;
                if (!TIMEZONE_OPTIONS_MAP[tzKey]) {
                    var txtMatch = (opt.textContent || '').trim().match(/^(UTC[+-]\d{2}:\d{2})/);
                    if (txtMatch) tzKey = txtMatch[1];
                }
                if (!val) {
                    opt.textContent = TIMEZONE_FIRST_OPTION[curLang] || 'Select Time Zone';
                } else if (TIMEZONE_OPTIONS_MAP[tzKey] && TIMEZONE_OPTIONS_MAP[tzKey][curLang]) {
                    opt.textContent = TIMEZONE_OPTIONS_MAP[tzKey][curLang];
                }
            }
        });

        // 5. Target Program and Sub-program options
        document.querySelectorAll('select[name="targetProgram"]').forEach(function(sel) {
            for (var i = 0; i < sel.options.length; i++) {
                var opt = sel.options[i];
                if (hasSsrOverride(opt.getAttribute('data-i18n'), curLang)) continue;
                var val = (opt.value || '').trim();
                if (!val) {
                    opt.textContent = SELECT_PROGRAM_FIRST_OPTION[curLang] || 'Select Option';
                } else if (TARGET_PROGRAM_OPTIONS_MAP[val] && TARGET_PROGRAM_OPTIONS_MAP[val][curLang]) {
                    opt.textContent = TARGET_PROGRAM_OPTIONS_MAP[val][curLang];
                }
            }
        });

        document.querySelectorAll('select[name="subProgram"], select#sub-service-choice, select#sub-service-choice-standalone').forEach(function(sel) {
            if (sel.options && sel.options.length > 0 && (!sel.options[0].value || sel.options[0].value === '') && !hasSsrOverride(sel.options[0].getAttribute('data-i18n'), curLang)) {
                sel.options[0].textContent = SELECT_SUBPROGRAM_FIRST_OPTION[curLang] || 'Select Sub-Program';
            }
        });

        // 6. Placeholders for common form fields
        for (var fName in FORM_PLACEHOLDER_MAP) {
            var fields = document.querySelectorAll('input[name="' + fName + '"], textarea[name="' + fName + '"]');
            fields.forEach(function(fEl) {
                if (fEl.closest && fEl.closest('#partnerForm')) return;
                if (hasSsrOverride(fEl.getAttribute('data-i18n-placeholder'), curLang)) return;
                if (FORM_PLACEHOLDER_MAP[fName][curLang]) {
                    fEl.setAttribute('placeholder', FORM_PLACEHOLDER_MAP[fName][curLang]);
                }
            });
        }

        // 7. Submit Button inside consultation forms
        document.querySelectorAll('form[onsubmit*="handleContactSubmit"] button[type="submit"], #standalone-contact-form button[type="submit"], #contact-portal-form button[type="submit"]').forEach(function(btn) {
            if (!btn.disabled && !btn.getAttribute('data-i18n')) {
                btn.textContent = SUBMIT_BTN_MAP[curLang] || SUBMIT_BTN_MAP['en'];
            }
        });
    }

    window.translateConsultationForms = translateConsultationForms;

    function applyTranslations(data, lang) {
        if (!data) return;
        // T24: Idempotency guard — skip if the same language was already applied and the DOM reflects it
        if (_lastAppliedLang === lang && document.documentElement.getAttribute('data-i18n-lang') === lang) {
            return; // already applied for this language — prevents "Stories Stories" duplication
        }
        _lastAppliedLang = lang;
        document.documentElement.setAttribute('data-i18n-lang', lang);
        var cfg = LANG_CONFIG[lang] || LANG_CONFIG['en'];

        // 1. Set HTML attributes
        document.documentElement.lang = cfg.code;
        document.documentElement.dir = cfg.dir;

        // 2. Set Body Font / Lang classes
        document.body.classList.remove('lang-en', 'lang-ar', 'lang-fa', 'lang-zh');
        document.body.classList.add('lang-' + cfg.code);

        // 3. Update Title & Meta based on current page
        var pathname = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : '';
        var href = (window.location && window.location.href) ? window.location.href.toLowerCase() : '';

        var titleAttrEl = document.querySelector('title[data-i18n]');
        var pageTitle = null;
        if (titleAttrEl) {
            var titleKey = titleAttrEl.getAttribute('data-i18n');
            pageTitle = getNestedValue(data, titleKey);
        }

        if (!pageTitle) {

            if (pathname.includes('/privacypolicy/') || href.includes('/privacypolicy/')) {
                pageTitle = getNestedValue(data, 'pages.privacyPolicy.metaTitle');
            } else if (pathname.includes('/cookiepolicy/') || href.includes('/cookiepolicy/')) {
                pageTitle = getNestedValue(data, 'pages.cookiePolicy.metaTitle');
            } else if (pathname.includes('/termsofuse/') || href.includes('/termsofuse/') || pathname.includes('/termsofservice/') || href.includes('/termsofservice/')) {
                pageTitle = getNestedValue(data, 'pages.termsOfUse.metaTitle');
            } else if (pathname.includes('/contact/') || href.includes('/contact/')) {
                pageTitle = getNestedValue(data, 'pages.contact.metaTitle');
            } else if (pathname.includes('/eligibilitychecker') || href.includes('/eligibilitychecker')) {
                pageTitle = getNestedValue(data, 'pages.eligibilityChecker.metaTitle');
            } else {
                var isHomePage = (pathname === '' || pathname === '/' || pathname.endsWith('/index.html')) &&
                                 !pathname.includes('/programs/') &&
                                 !pathname.includes('/citizenship') &&
                                 !pathname.includes('/residency') &&
                                 !pathname.includes('/about') &&
                                 !pathname.includes('/realestate') &&
                                 !pathname.includes('/educational') &&
                                 !pathname.includes('/social') &&
                                 !pathname.includes('/blog') &&
                                 !pathname.includes('/eligibilitychecker') &&
                                 !pathname.includes('/contact');
                if (isHomePage) {
                    pageTitle = (data.meta && data.meta.title);
                }
            }
        }

        if (pageTitle) {
            document.title = decodeHtmlEntities(pageTitle);
        }

        if (pathname.includes('/eligibilitychecker') || href.includes('/eligibilitychecker')) {
            var ecDesc = getNestedValue(data, 'pages.eligibilityChecker.metaDescription');
            if (ecDesc) {
                var descMetaEC = document.querySelector('meta[name="description"]');
                if (descMetaEC) descMetaEC.setAttribute('content', ecDesc);
                var ogDescEC = document.querySelector('meta[property="og:description"]');
                if (ogDescEC) ogDescEC.setAttribute('content', ecDesc);
            }
        }

        var isHomeForDesc = (pathname === '' || pathname === '/' || (pathname && pathname.endsWith('/index.html'))) &&
                            !pathname.includes('/programs/') &&
                            !pathname.includes('/citizenship') &&
                            !pathname.includes('/residency') &&
                            !pathname.includes('/about') &&
                            !pathname.includes('/realestate') &&
                            !pathname.includes('/educational') &&
                            !pathname.includes('/social') &&
                            !pathname.includes('/blog') &&
                            !pathname.includes('/privacypolicy') &&
                            !pathname.includes('/cookiepolicy') &&
                            !pathname.includes('/termsof') &&
                            !pathname.includes('/eligibilitychecker') &&
                            !pathname.includes('/contact');
        if (isHomeForDesc) {
            var pageDesc = getNestedValue(data, 'meta.description') || (data.meta && data.meta.description);
            if (pageDesc) {
                var descMeta = document.querySelector('meta[name="description"]');
                if (descMeta) descMeta.setAttribute('content', pageDesc);
                var ogDesc = document.querySelector('meta[property="og:description"]');
                if (ogDesc) ogDesc.setAttribute('content', pageDesc);
            }
        }

        // 4. Translate textContent for [data-i18n] with number localization
        var i18nElements = document.querySelectorAll('[data-i18n]');
        i18nElements.forEach(function (el) {
            var key = el.getAttribute('data-i18n');
            if (hasSsrOverride(key, lang)) return;
            var val = getNestedValue(data, key);
            if (val !== null && val !== undefined) {
                var localized = (lang === 'ar' || lang === 'fa') ? localizeNumbers(val, lang) : val;
                localized = decodeHtmlEntities(localized);
                var heroGlowChild = el.querySelector('.contact-hero-glow, .dominica-hero-glow, .stlucia-hero-glow');
                if (heroGlowChild && el !== heroGlowChild) {
                    if (heroGlowChild.textContent.trim() !== localized.trim()) {
                        heroGlowChild.textContent = localized;
                    }
                } else if (el.querySelector('span[data-i18n]') && el.querySelector('i, svg, [class*="fa-"]')) {
                    // Parent container has icons and a child span with data-i18n: do not wipe out icons!
                    var innerSpan = el.querySelector('span[data-i18n]');
                    if (innerSpan && innerSpan.textContent.trim() !== localized.trim()) innerSpan.textContent = localized;
                } else if (el.querySelector('i, svg, [class*="fa-"]') && el.querySelector('span')) {
                    // Parent has icon and inner span: update the span only
                    var targetSpan = el.querySelector('span');
                    if (targetSpan && targetSpan.textContent.trim() !== localized.trim()) targetSpan.textContent = localized;
                } else if (el.querySelector('.text-red-500, span.text-red-500')) {
                    // Form label has a required asterisk span: preserve it!
                    var starEl = el.querySelector('.text-red-500, span.text-red-500');
                    var starHtml = starEl ? starEl.outerHTML : ' <span class="text-red-500">*</span>';
                    el.innerHTML = localized + ' ' + starHtml;
                } else if (typeof localized === 'string' && localized.indexOf('<') !== -1 && localized.indexOf('>') !== -1) {
                    // If the translation contains HTML formatting (e.g. italic spans, line breaks), preserve it
                    el.innerHTML = localized;
                } else {
                    if (el.textContent.trim() !== localized.trim()) {
                        el.textContent = localized;
                    }
                }
            }
        });

        // 5. Translate innerHTML for [data-i18n-html] safely (preserving tag attributes, classes, and URLs)
        var i18nHtmlElements = document.querySelectorAll('[data-i18n-html]');
        i18nHtmlElements.forEach(function (el) {
            var key = el.getAttribute('data-i18n-html');
            if (hasSsrOverride(key, lang)) return;
            var val = getNestedValue(data, key);
            if (val !== null && val !== undefined) {
                el.innerHTML = decodeHtmlEntities(val);
            }
        });

        // 6. Translate placeholders for [data-i18n-placeholder]
        var i18nPlaceholders = document.querySelectorAll('[data-i18n-placeholder]');
        i18nPlaceholders.forEach(function (el) {
            var key = el.getAttribute('data-i18n-placeholder');
            if (hasSsrOverride(key, lang)) return;
            var val = getNestedValue(data, key);
            if (val !== null && val !== undefined) {
                var isTel = el.type === 'tel' || el.getAttribute('type') === 'tel';
                var text = (!isTel && (lang === 'ar' || lang === 'fa')) ? localizeNumbers(val, lang) : val;
                el.setAttribute('placeholder', decodeHtmlEntities(text));
            }
        });

        // 6a. Translate labels for [data-i18n-label] (e.g. optgroup labels)
        document.querySelectorAll('[data-i18n-label]').forEach(function (el) {
            var key = el.getAttribute('data-i18n-label');
            if (hasSsrOverride(key, lang)) return;
            var val = getNestedValue(data, key);
            if (val !== null && val !== undefined) {
                var text = (lang === 'ar' || lang === 'fa') ? localizeNumbers(val, lang) : val;
                el.setAttribute('label', decodeHtmlEntities(text));
            }
        });

        // 6b. Ensure footer address is translated across all pages and dynamically loaded footers
        var footerAddressVal = getNestedValue(data, 'footer.address');
        if (footerAddressVal && !hasSsrOverride('footer.address', lang)) {
            var localizedFooterAddr = (lang === 'ar' || lang === 'fa') ? localizeNumbers(footerAddressVal, lang) : footerAddressVal;
            document.querySelectorAll('footer p, .footer p').forEach(function (p) {
                if (p.querySelector('.fa-location-dot')) {
                    var span = p.querySelector('span');
                    if (span) {
                        span.textContent = decodeHtmlEntities(localizedFooterAddr);
                    }
                }
            });
        }

        // 7. Apply number localization to counters and numeric displays across DOM
        applyNumberLocalization(lang);

        // 7b. Force LTR on Phone Number and Country Code inputs across all forms
        document.querySelectorAll('input[type="tel"]').forEach(function (el) {
            el.setAttribute('dir', 'ltr');
            var parentFlex = el.closest('.flex');
            if (parentFlex) {
                parentFlex.setAttribute('dir', 'ltr');
            }
        });

        // Normalize country dial codes in dropdown buttons back to standard Western digits
        document.querySelectorAll('.selected-country-span').forEach(function (el) {
            var txt = el.textContent || '';
            el.textContent = txt
                .replace(/[٠-٩]/g, function (d) { return ARABIC_DIGITS.indexOf(d); })
                .replace(/[۰-۹]/g, function (d) { return PERSIAN_DIGITS.indexOf(d); });
        });

        // 7c. Localize Consultation & Inquiry Form elements (Dropdowns, Placeholders, Timezone)
        translateConsultationForms(lang);

        // 8. Update UI switcher states
        updateLanguageUI(lang);

        // 8b. Re-apply live published CMS hydration so custom CMS edits are NEVER wiped out by static i18n JSON
        if (typeof window.reapplyCmsHydration === 'function') {
            try {
                window.reapplyCmsHydration(lang);
            } catch (err) {
                console.warn('[i18n] Reapplying CMS hydration error:', err);
            }
        }

        // Re-apply translations specifically to the dynamic mega-menus and mobile menus
        var navMenus = document.querySelectorAll('#citizenship-menu, #residency-menu, #mob-cbi, #mob-rbi');
        navMenus.forEach(function (container) {
            container.querySelectorAll('[data-i18n]').forEach(function (el) {
                var key = el.getAttribute('data-i18n');
                if (hasSsrOverride(key, lang)) return;
                var val = getNestedValue(data, key);
                if (val !== null && val !== undefined) {
                    var localized = (lang === 'ar' || lang === 'fa') ? localizeNumbers(val, lang) : val;
                    el.textContent = decodeHtmlEntities(localized);
                }
            });
            container.querySelectorAll('[data-i18n-html]').forEach(function (el) {
                var key = el.getAttribute('data-i18n-html');
                if (hasSsrOverride(key, lang)) return;
                var val = getNestedValue(data, key);
                if (val !== null && val !== undefined) {
                    el.innerHTML = val;
                }
            });
        });

        // Localize internal navigation links and switcher hrefs
        localizeInternalLinks(lang);
        updateLanguageSwitcherHrefs();

        // 9. Reveal translated content instantly without any English flicker
        document.documentElement.classList.remove('i18n-pending');

        // Dispatch language change event for any custom components
        if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            try {
                window.dispatchEvent(new CustomEvent('languageChanged', {
                    detail: { lang: lang, config: cfg, data: data }
                }));
            } catch (e) {}
        }
        if (typeof window.updateWhatsAppWidget === 'function') {
            try { window.updateWhatsAppWidget(); } catch (e) {}
        }
        // Re-apply any CMS published overrides on top of the fresh translations
        if (typeof window.reapplyCmsHydration === 'function') {
            try { window.reapplyCmsHydration(lang); } catch (e) {}
        }
    }

    // Intercept counter animation updates to format in Arabic / Persian digits
    function setupCounterInterceptor() {
        var counterSelector = '.counter-value, .counter-val, .counter-element, [data-target]';
        var counters = document.querySelectorAll(counterSelector);
        if (!counters.length) return;

        var isUpdating = false;
        var observer = new MutationObserver(function (mutations) {
            if (isUpdating) return;
            if (currentLang !== 'ar' && currentLang !== 'fa') return;
            mutations.forEach(function (mutation) {
                var target = mutation.target.nodeType === 3 ? mutation.target.parentNode : mutation.target;
                if (target && target.matches && target.matches(counterSelector)) {
                    var text = target.textContent;
                    if (/[0-9]/.test(text)) {
                        isUpdating = true;
                        target.textContent = localizeNumbers(text, currentLang);
                        isUpdating = false;
                    }
                }
            });
        });

        counters.forEach(function(c) {
            observer.observe(c, { childList: true, characterData: true, subtree: true });
        });
    }

    function updateUrlPathForLang(lang) {
        if (!window.history || !window.history.pushState) return;
        if (window.location && window.location.protocol === 'file:') return;

        var pathname = window.location.pathname || '/';
        var search = window.location.search || '';
        var hash = window.location.hash || '';

        var segments = pathname.split('/').filter(Boolean);
        // If first segment is currently a supported lang code, remove it
        if (segments.length > 0 && ['ar', 'fa', 'zh', 'en'].indexOf(segments[0].toLowerCase()) !== -1) {
            segments.shift();
        }

        var newPathname = '';
        if (lang === 'en') {
            newPathname = '/' + segments.join('/');
        } else {
            newPathname = '/' + lang + (segments.length > 0 ? '/' + segments.join('/') : '/');
        }

        if (pathname.endsWith('/') && !newPathname.endsWith('/')) {
            newPathname += '/';
        }

        if (search.includes('lang=')) {
            var params = new URLSearchParams(search);
            params.delete('lang');
            var str = params.toString();
            search = str ? '?' + str : '';
        }

        var newUrl = newPathname + search + hash;
        if (newUrl !== (window.location.pathname + window.location.search + window.location.hash)) {
            window.history.pushState({ lang: lang }, '', newUrl);
        }
    }

    window.switchLanguage = function (targetLang, event) {
        var lang = normalizeLang(targetLang);

        try {
            localStorage.setItem('sharif_lang', lang);
            localStorage.setItem('sharif_preferred_lang', lang);
        } catch (e) {}

        // Immediately update button badge and dropdown UI so user gets instant visual confirmation
        updateLanguageUI(lang);

        var inIframe = false;
        try { inIframe = (window.self !== window.top); } catch (e) { inIframe = true; }
        var isEditor = inIframe || (window.location.search && (window.location.search.indexOf('cms_editor') !== -1 || window.location.search.indexOf('cms_preview') !== -1));

        // When testing offline on file:/// or inside CMS editor iframe: stay in-place without page reload
        if (isEditor || (window.location && window.location.protocol === 'file:')) {
            if (event && event.preventDefault) event.preventDefault();
            currentLang = lang;
            updateUrlPathForLang(lang);
            var dropdown = document.getElementById('lang-dropdown-menu');
            var arrow = document.getElementById('lang-arrow-icon');
            if (dropdown) dropdown.classList.add('hidden');
            if (arrow) arrow.style.transform = 'rotate(0deg)';
            loadTranslation(lang, function (data) {
                applyTranslations(data, lang);
            });
            return;
        }

        // On live public website:
        // If the clicked link element has an explicit valid href, prioritize it
        var explicitHref = '';
        if (event && event.currentTarget && typeof event.currentTarget.getAttribute === 'function') {
            explicitHref = (event.currentTarget.getAttribute('href') || '').trim();
        } else if (event && event.target && event.target.closest) {
            var clickedA = event.target.closest('a');
            if (clickedA) explicitHref = (clickedA.getAttribute('href') || '').trim();
        }

        var cleanPath = getCleanCurrentPath();
        var targetUrl = (lang === 'en') ? cleanPath : ('/' + lang + (cleanPath === '/' ? '/' : cleanPath));
        if (explicitHref && explicitHref !== '#' && !explicitHref.startsWith('javascript:')) {
            var explicitPathOnly = explicitHref.split('?')[0].split('#')[0];
            var isGenericHomeFallback = /^\/(?:(ar|fa|zh)\/)?$/i.test(explicitPathOnly);
            var isMatchingLang = (lang === 'en') ? !/^\/(ar|fa|zh)(\/|$)/i.test(explicitPathOnly) : new RegExp('^\\/' + lang + '(\\/|$)', 'i').test(explicitPathOnly);
            // Only honor explicitHref if it's NOT a static homepage fallback when we're on an internal page
            if (isMatchingLang && !(isGenericHomeFallback && cleanPath !== '/')) {
                targetUrl = explicitPathOnly;
            }
        }

        // If user clicked the language they are ALREADY on, just close the dropdown
        var currentClean = (window.location.pathname || '/').replace(/\/index\.html?$/i, '/');
        if (currentClean === targetUrl && currentLang === lang) {
            if (event && event.preventDefault) event.preventDefault();
            var dd = document.getElementById('lang-dropdown-menu');
            if (dd) dd.classList.add('hidden');
            return;
        }

        // Preserve campaign/UTM query parameters and hash across language switches
        var preservedSuffix = getPreservedSearchAndHash();
        if (preservedSuffix && targetUrl.indexOf('?') === -1 && targetUrl.indexOf('#') === -1) {
            targetUrl += preservedSuffix;
        }

        // Navigate cleanly to the dedicated localized page!
        if (event && event.preventDefault) event.preventDefault();
        window.location.href = targetUrl;
    };

    window.addEventListener('popstate', function () {
        var lang = getInitialLang();
        if (lang !== currentLang) {
            currentLang = lang;
            loadTranslation(lang, function (data) {
                applyTranslations(data, lang);
            });
        }
    });

    function sanitizeLangDropdownLabels() {
        var dropdown = document.getElementById('lang-dropdown-menu');
        if (!dropdown) return;
        var nativeLabels = {
            'en': 'English',
            'ar': 'العربية',
            'fa': 'فارسی',
            'zh': '中文'
        };
        var options = dropdown.querySelectorAll('.lang-option');
        for (var i = 0; i < options.length; i++) {
            var opt = options[i];
            var langCode = opt.getAttribute('data-lang');
            if (langCode && nativeLabels[langCode]) {
                var span = opt.querySelector('span:first-child');
                if (span) {
                    var txt = (span.textContent || '').trim();
                    if (txt.indexOf('?') !== -1 || isMojibakeString(txt) || !txt) {
                        span.textContent = nativeLabels[langCode];
                    }
                }
            }
        }
    }

    window.toggleLangDropdown = function (event) {
        if (event) {
            event.stopPropagation();
        }
        sanitizeLangDropdownLabels();
        var dropdown = document.getElementById('lang-dropdown-menu');
        var arrow = document.getElementById('lang-arrow-icon');
        if (dropdown) {
            var isClosed = dropdown.classList.contains('hidden');
            if (isClosed) {
                dropdown.classList.remove('hidden');
                if (arrow) arrow.style.transform = 'rotate(180deg)';
            } else {
                dropdown.classList.add('hidden');
                if (arrow) arrow.style.transform = 'rotate(0deg)';
            }
        }
    };

    // Close dropdown when clicking outside
    document.addEventListener('click', function (e) {
        var dropdown = document.getElementById('lang-dropdown-menu');
        var trigger = document.getElementById('lang-switcher-btn');
        var arrow = document.getElementById('lang-arrow-icon');
        if (dropdown && !dropdown.classList.contains('hidden')) {
            if (trigger && !trigger.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.add('hidden');
                if (arrow) arrow.style.transform = 'rotate(0deg)';
            }
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            var dropdown = document.getElementById('lang-dropdown-menu');
            var arrow = document.getElementById('lang-arrow-icon');
            if (dropdown && !dropdown.classList.contains('hidden')) {
                dropdown.classList.add('hidden');
                if (arrow) arrow.style.transform = 'rotate(0deg)';
            }
        }
    });

    // Global RTL-aware carousel navigation for any page with dominica-blog-slider-inner
    var dominicaBlogSliderIndex = 0;

    function updateDominicaBlogSliderGlobal() {
        var inner = document.getElementById('dominica-blog-slider-inner');
        if (!inner) return;
        var card = inner.querySelector('div');
        if (!card) return;

        var isRTL = document.documentElement.dir === 'rtl';
        var cardWidth = card.offsetWidth + 24;
        var visibleCards = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
        var totalCards = inner.children.length;
        var maxIndex = Math.max(totalCards - visibleCards, 0);

        dominicaBlogSliderIndex = Math.max(0, Math.min(dominicaBlogSliderIndex, maxIndex));

        if (isRTL) {
            inner.style.transform = 'translateX(' + (dominicaBlogSliderIndex * cardWidth) + 'px)';
        } else {
            inner.style.transform = 'translateX(-' + (dominicaBlogSliderIndex * cardWidth) + 'px)';
        }
    }

    // Auto-scroll disabled per user request: navigation buttons only
    function startDominicaBlogAutoScrollGlobal() {}
    function stopDominicaBlogAutoScrollGlobal() {}
    function restartDominicaBlogAutoScrollGlobal() {}
    function setupDominicaBlogHoverPauseGlobal() {}

    function slideDominicaBlogsGlobal(direction) {
        var inner = document.getElementById('dominica-blog-slider-inner');
        if (!inner) return;
        var card = inner.querySelector('div');
        if (!card) return;

        var isRTL = document.documentElement.dir === 'rtl';
        var visibleCards = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
        var totalCards = inner.children.length;
        var maxIndex = Math.max(totalCards - visibleCards, 0);

        var isNext = isRTL ? (direction === 'left') : (direction === 'right');

        if (isNext) {
            if (dominicaBlogSliderIndex >= maxIndex) {
                dominicaBlogSliderIndex = 0;
            } else {
                dominicaBlogSliderIndex++;
            }
        } else {
            if (dominicaBlogSliderIndex <= 0) {
                dominicaBlogSliderIndex = maxIndex;
            } else {
                dominicaBlogSliderIndex--;
            }
        }

        updateDominicaBlogSliderGlobal();
    }

    try {
        Object.defineProperty(window, 'slideDominicaBlogs', {
            get: function () { return slideDominicaBlogsGlobal; },
            set: function () {},
            configurable: true
        });
    } catch (e) {
        window.slideDominicaBlogs = slideDominicaBlogsGlobal;
    }

    // Intercept clicks on slider prev/next buttons globally across all pages
    document.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('button, a') : null;
        if (!btn) return;
        var onclickAttr = btn.getAttribute('onclick') || '';
        if (onclickAttr.indexOf('slideDominicaBlogs') !== -1 || btn.id === 'dominica-blog-btn-prev' || btn.id === 'dominica-blog-btn-next') {
            e.preventDefault();
            e.stopImmediatePropagation();
            var dir = (onclickAttr.indexOf("'left'") !== -1 || onclickAttr.indexOf('"left"') !== -1 || btn.id === 'dominica-blog-btn-prev') ? 'left' : 'right';
            slideDominicaBlogsGlobal(dir);
        }
    }, true);

    window.addEventListener('languageChanged', function () {
        dominicaBlogSliderIndex = 0;
        updateDominicaBlogSliderGlobal();
    });

    window.addEventListener('resize', function () {
        updateDominicaBlogSliderGlobal();
    });

    document.addEventListener('DOMContentLoaded', function () {
        updateDominicaBlogSliderGlobal();
        sanitizeLangDropdownLabels();
    });
    updateDominicaBlogSliderGlobal();
    sanitizeLangDropdownLabels();
    // Enforce standard Western digits in phone inputs on live typing/pasting
    document.addEventListener('input', function (e) {
        if (e.target && (e.target.type === 'tel' || e.target.getAttribute('type') === 'tel')) {
            var val = e.target.value;
            if (/[٠-٩۰-۹]/.test(val)) {
                e.target.value = val
                    .replace(/[٠-٩]/g, function (d) { return ARABIC_DIGITS.indexOf(d); })
                    .replace(/[۰-۹]/g, function (d) { return PERSIAN_DIGITS.indexOf(d); });
            }
        }
    }, true);

    function loadWhatsAppWidget() {
        try {
            var path = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : '';
            var href = (window.location && window.location.href) ? window.location.href.toLowerCase() : '';
            var search = (window.location && window.location.search) ? window.location.search.toLowerCase() : '';
            if (path.indexOf('/admin/') !== -1 || path.indexOf('admin') !== -1 || href.indexOf('dashboard.html') !== -1) return;
            if (window.self !== window.top) return;
            if (search.indexOf('cms_editor') !== -1 || search.indexOf('cms_preview') !== -1) return;
        } catch (e) {}

        if (window.updateWhatsAppWidget) {
            window.updateWhatsAppWidget();
            return;
        }
        if (document.getElementById('sg-whatsapp-script') || document.querySelector('script[src*="whatsapp-widget.js"]')) return;

        var widgetScript = document.createElement('script');
        widgetScript.id = 'sg-whatsapp-script';
        widgetScript.src = '/assets/js/whatsapp-widget.js?v=' + Date.now();
        widgetScript.async = true;
        (document.body || document.head).appendChild(widgetScript);
    }

    function loadWebinarBanner() {
        try {
            var path = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : '';
            var href = (window.location && window.location.href) ? window.location.href.toLowerCase() : '';
            var search = (window.location && window.location.search) ? window.location.search.toLowerCase() : '';
            if (path.indexOf('/admin/') !== -1 || path.indexOf('admin') !== -1 || href.indexOf('dashboard.html') !== -1) return;
            if (path.indexOf('/webinars') !== -1 || path.indexOf('/events') !== -1) return;
            if (path.indexOf('/partners') !== -1 || path.indexOf('/contact') !== -1 || path.indexOf('/eligibilitychecker') !== -1) return;
            if (path.indexOf('/aboutus') !== -1 || path.indexOf('/about-founder') !== -1 || path.indexOf('/socialresponsibility') !== -1) return;
            if (path.indexOf('/privacypolicy') !== -1 || path.indexOf('/termsofuse') !== -1 || path.indexOf('/cookiepolicy') !== -1 || path.indexOf('404') !== -1) return;
            if (window.self !== window.top) return;
            if (search.indexOf('cms_editor') !== -1 || search.indexOf('cms_preview') !== -1) return;

            var isBlog = path.indexOf('/blog') !== -1;
            var isProgram = path.indexOf('/programs') !== -1;
            var isCitizenship = path.indexOf('citizenship') !== -1;
            var isResidency = path.indexOf('residency') !== -1;
            if (!isBlog && !isProgram && !isCitizenship && !isResidency) return;
        } catch (e) { return; }

        if (window.__sgWebinarBannerLoaded || document.getElementById('sg-webinar-banner-script') || document.querySelector('script[src*="blog-webinar-banner.js"]')) {
            if (window.initWebinarBlogBanner) window.initWebinarBlogBanner();
            return;
        }

        var isFile = window.location.protocol === 'file:';
        var bannerScript = document.createElement('script');
        bannerScript.id = 'sg-webinar-banner-script';
        var bPath = '/assets/js/blog-webinar-banner.js?v=' + Date.now();
        if (isFile) {
            var refEl = document.querySelector('script[src*="assets/js/"]') || document.querySelector('link[href*="assets/"]');
            if (refEl) {
                var refStr = refEl.getAttribute('src') || refEl.getAttribute('href') || '';
                var aIdx = refStr.indexOf('assets/');
                if (aIdx !== -1) bPath = refStr.substring(0, aIdx) + 'assets/js/blog-webinar-banner.js';
            }
        }
        bannerScript.src = bPath;
        bannerScript.async = true;
        (document.body || document.head).appendChild(bannerScript);
    }

    function loadBlogTranslator() {
        try {
            var path = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : '';
            if (path.indexOf('/blog/') === -1 && path.indexOf('/blog') === -1) return;
        } catch (e) { return; }

        if (window.getLocalizedArticleData || document.getElementById('sg-blog-translator-script') || document.querySelector('script[src*="blog-translator.js"]')) return;

        var btScript = document.createElement('script');
        btScript.id = 'sg-blog-translator-script';
        btScript.src = '/assets/js/blog-translator.js?v=' + Date.now();
        btScript.async = true;
        (document.body || document.head).appendChild(btScript);
    }

    function ensureMultilingualCSS() {
        if (document.querySelector('link[href*="multilingual.css"]')) return;
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '/assets/css/multilingual.css?v=7';
        document.head.appendChild(link);
    }

    // Dynamically inject cms-live.js (public CMS overlay, safe for all visitors)
    function loadCmsLive() {
        try {
            var path = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : '';
            var href = (window.location && window.location.href) ? window.location.href.toLowerCase() : '';
            var search = (window.location && window.location.search) ? window.location.search.toLowerCase() : '';
            if (path.indexOf('/admin/') !== -1 || path.indexOf('admin') !== -1 || href.indexOf('dashboard.html') !== -1) return;
            if (window.self !== window.top) return;
            if (search.indexOf('cms_editor') !== -1 || search.indexOf('cms_preview') !== -1) return;
        } catch (e) {}

        if (document.querySelector('script[src*="cms-live.js"]')) return; // already loaded
        var s = document.createElement('script');
        s.src = '/assets/js/cms-live.js?v=' + Date.now();
        s.async = true;
        document.head.appendChild(s);
    }

    function getPageNativeLang() {
        var pathname = (window.location && window.location.pathname) ? window.location.pathname : '';
        var segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0) {
            var first = segments[0].toLowerCase();
            if (first === 'ar' || first === 'fa' || first === 'zh') {
                return normalizeLang(first);
            }
        }
        return 'en';
    }

    function init() {
        // Ensure multilingual CSS styling is always loaded
        ensureMultilingualCSS();

        var pageNativeLang = getPageNativeLang();
        currentLang = getInitialLang();

        // Enforce correct HTML dir and lang based on resolved currentLang
        if (currentLang === 'ar' || currentLang === 'fa') {
            document.documentElement.dir = 'rtl';
            document.documentElement.lang = currentLang;
        } else {
            document.documentElement.dir = 'ltr';
            document.documentElement.lang = currentLang;
        }

        // Safety: unmask immediately
        document.documentElement.classList.remove('i18n-pending');

        // Heal stale localStorage if visitor was previously tested in Chinese/Arabic
        try {
            var inIframe = false;
            try { inIframe = (window.self !== window.top); } catch (e) { inIframe = true; }
            var isEditor = inIframe || (window.location.search && (window.location.search.indexOf('cms_editor') !== -1 || window.location.search.indexOf('cms_preview') !== -1));
            if (!isEditor && currentLang === 'en') {
                var stored = localStorage.getItem('sharif_lang');
                if (stored && stored !== 'en') {
                    localStorage.setItem('sharif_lang', 'en');
                    localStorage.setItem('sharif_preferred_lang', 'en');
                }
            }
        } catch (e) {}

        setupCounterInterceptor();
        localizeInternalLinks(currentLang);
        updateLanguageSwitcherHrefs();
        updateLanguageUI(currentLang);

        // Mount Universal Navigation System across all pages
        try {
            if (typeof window.mountUniversalNavbar === 'function') {
                window.mountUniversalNavbar();
            } else {
                (function() {
                    var pfx = (window.location.protocol === 'file:') ? '' : '/';
                    if (!document.querySelector('link[href*="navbar.css"]')) {
                        var l = document.createElement('link');
                        l.rel = 'stylesheet';
                        l.href = pfx + 'assets/css/navbar.css';
                        document.head.appendChild(l);
                    }
                    if (!document.querySelector('script[src*="navbar.js"]')) {
                        var s = document.createElement('script');
                        s.src = pfx + 'assets/js/navbar.js';
                        s.onload = function() {
                            if (typeof window.mountUniversalNavbar === 'function') {
                                window.mountUniversalNavbar();
                            }
                        };
                        document.head.appendChild(s);
                    }
                })();
            }
        } catch(e) {}

        // Preload translation in background.
        // If currentLang matches pageNativeLang, page was ALREADY server-rendered (SSG) in that language!
        // We DO NOT overwrite the live DOM with static JSON, preventing any flash of old content / flicker!
        loadTranslation(currentLang, function (data) {
            if (currentLang !== pageNativeLang) {
                applyTranslations(data, currentLang);
            } else {
                if (currentLang === 'ar' || currentLang === 'fa') {
                    applyNumberLocalization(currentLang);
                }
                translateConsultationForms(currentLang);
                // Self-heal: If any [data-i18n] element has empty text, fill it from dictionary!
                try {
                    document.querySelectorAll('[data-i18n]').forEach(function (el) {
                        if (!el.textContent.trim()) {
                            var k = el.getAttribute('data-i18n');
                            var val = getNestedValue(data, k);
                            if (val && typeof val === 'string') {
                                el.textContent = decodeHtmlEntities(val);
                            }
                        }
                    });
                } catch (e) {}
            }
        });

        // Load CMS live-content overlay on all public pages
        loadCmsLive();

        // Initialize blog translation engine on blog pages
        loadBlogTranslator();

        // Initialize floating WhatsApp advisor widget site-wide
        loadWhatsAppWidget();

        // Initialize floating webinar banner on matching blogs, citizenship, and program pages
        loadWebinarBanner();

        // Initialize footer canvas video site-wide
        initFooterCanvasVideo();

        // Ensure Blog navigation links site-wide always route to /blog/ (never root /)
        function normalizeNavLinks() {
            document.querySelectorAll('a[data-i18n="nav.blog"], a[data-i18n="megaMenu.insights"]').forEach(function(el) {
                var href = el.getAttribute('href') || '';
                if (href === '/' || href === 'index.html' || href === '../index.html' || href === '') {
                    el.setAttribute('href', '/blog/');
                }
            });
        }
        normalizeNavLinks();

        // Safety fallback: if anything stalls, unmask the UI so user is never blocked
        setTimeout(function () {
            document.documentElement.classList.remove('i18n-pending');
        }, 1500);
    }

    // Global Robust Footer Canvas Video Controller
    function initFooterCanvasVideo() {
        const canvas = document.getElementById("footer-seamless-canvas");
        if (!canvas || canvas._hasCanvasEngine) return;
        canvas._hasCanvasEngine = true;

        if (window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
            canvas.style.display = 'none';
            return;
        }

        const v1 = document.getElementById("footer-hidden-video");
        const v2 = document.getElementById("footer-hidden-video-2");
        if (!v1) return;

        // Defer video attachment until footer approaches viewport and load standby only after primary buffers
        const defaultVideoSrc = '/assets/videos/footer_bg_e58bba71.mp4';
        function prepareVideo(v) {
            if (!v || v._sgPrepared) return;
            v._sgPrepared = true;
            v.classList.remove('hidden');
            v.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;opacity:0.001;pointer-events:none;z-index:-100;';
            v.muted = true;
            v.playsInline = true;
            v.setAttribute('muted', '');
            v.setAttribute('playsinline', '');
            v.setAttribute('webkit-playsinline', '');
            v.preload = 'auto';

            var srcEl = v.querySelector('source');
            var rawSrc = '';
            if (srcEl) {
                rawSrc = srcEl.getAttribute('src') || srcEl.getAttribute('data-src') || '';
            }
            if (!rawSrc) {
                rawSrc = v.getAttribute('src') || v.getAttribute('data-src') || '';
            }
            if (!rawSrc || rawSrc === 'none') {
                rawSrc = defaultVideoSrc;
            } else if (!rawSrc.startsWith('/') && !rawSrc.startsWith('http')) {
                rawSrc = '/' + rawSrc.replace(/^(\.\.\/)+/, '').replace(/^\.?\//, '');
            }

            if (srcEl) {
                srcEl.src = rawSrc;
                srcEl.setAttribute('src', rawSrc);
            }
            if (!v.src || !v.src.endsWith(rawSrc.replace(/^\//, ''))) {
                v.src = rawSrc;
            }
            try {
                v.load();
            } catch(e) {}
        }

        let activeVideo = v1;
        let standbyVideo = v2;
        let crossfadeAlpha = 0;
        let isFading = false;
        let animationFrameId = null;
        let isFooterVisible = false;
        let v1Attached = false;
        let v2Attached = false;

        function attachPrimaryVideo() {
            if (v1Attached) return;
            v1Attached = true;
            prepareVideo(v1);
            if (v2 && !v2Attached) {
                v1.addEventListener('canplaythrough', function() {
                    if (v2Attached) return;
                    v2Attached = true;
                    prepareVideo(v2);
                }, { once: true });
            }
        }

        [v1, v2].forEach(function(v) {
            if (!v) return;
            v.addEventListener('ended', function() {
                if (activeVideo === v && (!standbyVideo || standbyVideo.readyState < 2)) {
                    try {
                        v.currentTime = 0;
                        v.play().catch(function() {});
                    } catch(e) {}
                }
            });
        });

        const ctx = canvas.getContext("2d", { alpha: false });

        function resizeCanvas() {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            const parent = canvas.parentElement || canvas.closest('footer') || canvas;
            const w = Math.floor((parent.clientWidth || canvas.offsetWidth || window.innerWidth) * dpr);
            const h = Math.floor((parent.clientHeight || canvas.offsetHeight || 500) * dpr);
            if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
                canvas.width = w;
                canvas.height = h;
            }
        }

        if (window.ResizeObserver) {
            try {
                new ResizeObserver(resizeCanvas).observe(canvas.parentElement || canvas);
            } catch(e) {}
        }
        window.addEventListener("resize", resizeCanvas, { passive: true });
        resizeCanvas();

        function renderFrame() {
            if (!isFooterVisible) return;

            if (activeVideo && activeVideo.duration && activeVideo.currentTime >= activeVideo.duration - 1.2 && !isFading && standbyVideo && standbyVideo.readyState >= 2) {
                isFading = true;
                standbyVideo.currentTime = 0;
                standbyVideo.play().catch(function() {});
            }
            if (isFading) {
                crossfadeAlpha += 0.04;
                if (crossfadeAlpha >= 1) {
                    crossfadeAlpha = 1;
                    if (activeVideo) activeVideo.pause();
                    let temp = activeVideo;
                    activeVideo = standbyVideo;
                    standbyVideo = temp;
                    isFading = false;
                    crossfadeAlpha = 0;
                }
            }
            ctx.globalAlpha = 1;
            if (activeVideo && activeVideo.readyState >= 2) {
                ctx.drawImage(activeVideo, 0, 0, canvas.width, canvas.height);
            } else if (activeVideo && v1Attached && activeVideo.paused) {
                activeVideo.play().catch(function() {});
            }
            if (isFading && standbyVideo && standbyVideo.readyState >= 2) {
                ctx.globalAlpha = crossfadeAlpha;
                ctx.drawImage(standbyVideo, 0, 0, canvas.width, canvas.height);
            }
            animationFrameId = requestAnimationFrame(renderFrame);
        }

        function startPlayback() {
            attachPrimaryVideo();
            resizeCanvas();
            if (activeVideo && activeVideo.paused) {
                var playPromise = activeVideo.play();
                if (playPromise !== undefined) {
                    playPromise.catch(function() {});
                }
            }
            if (!animationFrameId) {
                renderFrame();
            }
        }

        function pausePlayback() {
            if (activeVideo) activeVideo.pause();
            if (standbyVideo) standbyVideo.pause();
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
        }

        const target = canvas.closest('footer') || canvas.parentElement || canvas;
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                    isFooterVisible = entry.isIntersecting;
                    if (isFooterVisible) {
                        startPlayback();
                    } else {
                        pausePlayback();
                    }
                });
            }, { rootMargin: '350px' });
            observer.observe(target);
        } else {
            isFooterVisible = true;
            startPlayback();
        }

        // Handle user interaction unlock for mobile browsers
        function unlockAutoplay() {
            if (activeVideo && activeVideo.paused && isFooterVisible) {
                activeVideo.play().catch(function() {});
            }
        }
        ['touchstart', 'click', 'scroll'].forEach(function(evt) {
            window.addEventListener(evt, unlockAutoplay, { once: true, passive: true });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

