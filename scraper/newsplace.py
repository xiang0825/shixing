"""新闻标题说的是哪一种天灾、在哪里。只看标题，看不出来的就算在那家媒体自己的地区。"""
import re

种类 = (("地震", r"\bgempa\b|earthquake|\bquakes?\b|aftershock|tsunami|地震|强震|余震|海啸|海嘯|津波|지진|쓰나미|แผ่นดินไหว|động đất|\blindol\b"),
      ("火山", r"volcan(?!o bay)|\berupsi\b|gunung[^,.]{0,20}meletus|eruption|火山|화산|núi lửa|\bbulkan\b"),
      ("水灾", r"\bbanjir\b|\bfloods?\b|\bflooding\b|\bflooded\b|floodwater|deluge|水灾|水災|洪水|洪灾|洪災|淹水|水患|浸水|水浸|홍수|침수|น้ำท่วม|lũ|ngập|\bbaha\b"),
      ("山崩", r"landslides?|mudslides?|landslip|\btanah runtuh\b|\blongsor\b|sinkhole|山崩|土崩|土石流|塌方|走山|산사태|ดินถล่ม|sạt lở"),
      ("风暴", r"typhoon|cyclone|hurricane|tornado|tropical (?:storm|depression)|winter storm|snowstorm|blizzard|(?:severe|violent|powerful|deadly|holiday|christmas|boxing day|thunder)\s?storms?|storms? (?:hits?|batters?|lash|kills?|warning|could|brings?|leaves?|forces?|causes?)|\bribut\b|\btaufan\b|puting beliung|monsoon surge|台风|颱風|台風|龙卷风|龍捲風|暴风雪|暴風雪|태풍|พายุ|\bbão\b|\bbagyo\b"),
      ("火灾", r"\bkebakaran\b|\bterbakar\b|\bhangus\b|dijilat api|\bfires?\b|\bblaze\b|\binferno\b|\bgutted\b|wildfires?|bushfires?|火灾|火災|大火|失火|起火|火警|山火|焚毁|焚燬|烧毁|燒毀|火烧|화재|산불|ไฟไหม้|cháy|\bsunog\b"))
种类 = [(a, re.compile(b, re.I)) for a, b in 种类]
不算 = re.compile(r"cease\s?-?fire|gun\s?-?fire|cross\s?fire|under fire|open(?:s|ed|ing)? fire|line of fire|fire(?:s|d)? (?:at|on|shots?|\d+ |rounds?|back|coach|manager|missiles?|rockets?|off|up)|(?:to|will|not|may|could|can|would) fire\b|fire sale|fire jellyfish|fire ?works?|on fire (?:for|in|with|as)|catch(?:es)? fire with|firing|fire tv|firefox|fire (?:emblem|horse|safety award|and ice)|playing with fire|hire and fire|friendly fire|flood of|flooded with|flood(?:s|ing)? (?:the market|social|the internet)|brainstorm|storm(?:s|ed)? (?:off|out|into|past|to (?:victory|win|title))|perfect storm|storm (?:in a teacup|over)|political storm|desert storm|melbourne storm|oklahoma city|thunder|volcano bay|eruption of|baptism|火锅|火力|开火|開火|交火|停火|走火|火箭|火车|火車|灭火器|救火队|防火墙|冒火|惹火|火辣|火红|火爆|烟火|煙火|香火|热火|熱火|票房|剧情|剧集|选举|補選|补选|election|\bpolls?\b|lighting a fire|电影|電影|映画|movie|film|series|drama|album|lagu|filem", re.I)

州 = {"玻璃市": r"perlis|kangar|玻璃市", "吉打": r"kedah|alor setar|sungai petani|langkawi|kulim|baling|吉打|亚罗士打|浮罗交怡|双溪大年", "槟城": r"penang|pulau pinang|george ?town|butterworth|bukit mertajam|bayan lepas|槟城|檳城|北海|威省|槟岛", "霹雳": r"\bperak\b|ipoh|taiping|teluk intan|sitiawan|kampar|manjung|霹雳|怡保|太平市|安顺|金宝", "雪兰莪": r"selangor|shah alam|petaling|klang(?! valley)|subang|puchong|kajang|sepang|gombak|ampang|rawang|cyberjaya|bangi|serdang|hulu langat|kuala langat|kuala selangor|雪兰莪|雪州|莎阿南|八打灵|巴生|梳邦|蒲种|加影|乌鲁冷岳|双威",
      "吉隆坡": r"kuala lumpur|\bkl\b|cheras|bukit bintang|kepong|setapak|klang valley|吉隆坡|隆市|蕉赖|甲洞|雪隆", "布城": r"putrajaya|布城", "森美兰": r"negeri sembilan|\bn\.? ?sembilan|seremban|port dickson|nilai|jempol|森美兰|森州|芙蓉|波德申", "马六甲": r"melaka|malacca|马六甲|馬六甲", "柔佛": r"\bjohor|\bjb\b|batu pahat|muar|kluang|segamat|kota tinggi|mersing|pontian|iskandar puteri|pasir gudang|kulai|tangkak|柔佛|新山|峇株|麻坡|居銮|昔加末|哥打丁宜|丰盛港|笨珍",
      "彭亨": r"pahang|kuantan|temerloh|cameron highlands|genting|bentong|raub|pekan\b|rompin|jerantut|彭亨|关丹|文冬|劳勿|金马仑|云顶|淡马鲁", "登嘉楼": r"terengganu|kemaman|dungun|besut|setiu|marang|登嘉楼|瓜登|甘马挽|龙运", "吉兰丹": r"kelantan|kota bharu|gua musang|kuala krai|tumpat|pasir mas|rantau panjang|machang|jeli\b|吉兰丹|哥打巴鲁|话望生|瓜拉吉赖", "砂拉越": r"sarawak|kuching|\bmiri\b|\bsibu\b|bintulu|kapit|mukah|betong|serian|samarahan|limbang|砂拉越|砂州|古晋|美里|诗巫|民都鲁", "沙巴": r"\bsabah|kota kinabalu|sandakan|tawau|lahad datu|semporna|keningau|penampang|kudat|kayu madang|ranau|沙巴|亚庇|山打根|斗湖|拿笃|仙本那|根地咬", "纳闽": r"\blabuan|纳闽"}
州 = [(a, re.compile(r"(?<![a-z])(?:%s)" % b, re.I)) for a, b in 州.items()]

国 = {"SG": r"singapore|\bhdb\b|teban gardens|新加坡|狮城", "ID": r"indonesia|jakarta|\bjava\b|\bjawa\b|sumatr?a|sulawesi|\baceh\b|\bbali\b|lombok|kalimantan|papua(?! new)|semeru|merapi|印尼|印度尼西亚|雅加达|苏门答腊|爪哇|巴厘", "PH": r"philippin|manila|luzon|mindanao|\bcebu\b|visayas|davao|kanlaon|菲律宾|菲律賓|马尼拉|吕宋", "TH": r"thailand|\bthai\b|bangkok|phuket|hat yai|songkhla|chiang mai|泰国|泰國|曼谷|合艾|普吉|泰南", "VN": r"vietnam|hanoi|ho chi minh|越南|河内|胡志明", "MM": r"myanmar|burma|yangon|mandalay|缅甸|緬甸", "KH": r"cambodia|phnom penh|柬埔寨|金边", "LA": r"\blaos\b|vientiane|老挝|寮国", "BN": r"brunei|文莱|汶莱",
     "TW": r"taiwan|taipei|hualien|kaohsiung|台湾|台灣|臺灣|台北|花莲|花蓮|高雄|台中|台南|新北|桃园", "HK": r"hong kong|tai po|kowloon|wang fuk|香港|大埔|九龙|九龍|宏福苑", "MO": r"macau|macao|澳门|澳門", "CN": r"\bchina\b|chinese|beijing|shanghai|guangdong|sichuan|yunnan|tibet|xinjiang|gansu|中国|中國|北京|上海|广东|廣東|四川|云南|西藏|新疆|甘肃|浙江|福建|河南|湖南|湖北|贵州|广西|内蒙|宁夏|陕西|山西|山东|河北|江苏|安徽|江西|辽宁|黑龙江|吉林|海南|青海|重庆|天津", "JP": r"japan|tokyo|osaka|hokkaido|noto\b|kyushu|okinawa|sanriku|aomori|日本|东京|東京|大阪|北海道|能登|九州|冲绳|三陆|三陸|青森", "KR": r"south korea|korean?\b|seoul|busan|韩国|韓國|首尔|釜山", "KP": r"north korea|pyongyang|朝鲜",
     "IN": r"\bindia\b|indian (?!ocean|wells)|delhi|mumbai|kerala|assam|srinagar|kashmir|bengal(?!uru)|chennai|goa\b|tamil nadu|himachal|uttarakhand|印度(?!尼|洋)|孟买|新德里", "PK": r"pakistan|karachi|lahore|巴基斯坦", "BD": r"bangladesh|dhaka|孟加拉", "LK": r"sri lanka|colombo\b|斯里兰卡", "NP": r"\bnepal|kathmandu|尼泊尔", "AF": r"afghan|kabul|阿富汗", "IR": r"\biran|tehran|hormuz|伊朗", "TR": r"türkiye|turkiye|turkey|turkish|istanbul|土耳其", "SY": r"\bsyria|叙利亚", "IQ": r"\biraq|伊拉克", "IL": r"\bisrael|以色列", "PS": r"\bgaza|加沙|加薩", "SA": r"saudi|沙特|沙地", "AE": r"\buae\b|dubai|abu dhabi|迪拜|阿联酋", "YE": r"\byemen|也门", "LB": r"lebanon|黎巴嫩",
     "AU": r"australia|sydney|melbourne|queensland|brisbane|perth\b|victoria(?:n)? (?:fire|bush)|\bnsw\b|new south wales|tasmania|darwin|cairns|澳洲|澳大利亚|悉尼|墨尔本|昆士兰", "NZ": r"new zealand|auckland|wellington\b|christchurch|纽西兰|新西兰", "PG": r"papua new guinea|巴布亚新几内亚", "FJ": r"\bfiji|斐济", "VU": r"vanuatu|瓦努阿图",
     "US": r"\bu\.?s\.?a?\b(?!\s?open)|united states|america(?!n idol)|california|los angeles|texas|florida|new york|hawaii|alaska|washington|oregon|colorado|arizona|louisiana|carolina|kentucky|tennessee|美国|美國|加州|德州|佛州|纽约|夏威夷|阿拉斯加|洛杉矶", "CA": r"\bcanada|canadian|toronto|vancouver|alberta|british columbia|quebec|加拿大|温哥华|多伦多", "MX": r"\bmexic|墨西哥", "GT": r"guatemala|危地马拉", "CU": r"\bcuba|古巴", "JM": r"jamaica|牙买加", "HT": r"\bhaiti|海地", "VE": r"venezuela|caracas|委内瑞拉", "CO": r"\bcolombia|哥伦比亚", "EC": r"ecuador|厄瓜多尔", "PE": r"\bperu|秘鲁", "BR": r"\bbrazil|rio de janeiro|sao paulo|巴西", "CL": r"\bchile\b|chilean|智利", "AR": r"argentin|patagonia|阿根廷", "BO": r"bolivia|玻利维亚",
     "GB": r"\bu\.?k\.?\b|britain|british(?! columbia)|england|scotland|scottish|\bwales\b|welsh|london|cairngorms|manchester|英国|英國|伦敦|苏格兰|威尔士", "IE": r"\bireland|dublin|爱尔兰", "FR": r"\bfrance|\bfrench\b|paris\b|法国|法國|巴黎", "ES": r"\bspain|spanish|valencia|madrid|西班牙", "PT": r"portugal|lisbon|葡萄牙", "IT": r"\bitaly|italian|sicily|\betna\b|vesuvius|意大利|义大利", "GR": r"\bgreece|\bgreek\b|santorini|athens|希腊", "DE": r"\bgerman|berlin|德国|德國|柏林", "CH": r"switzerland|swiss|crans-montana|瑞士", "AT": r"\baustria(?!l)|奥地利", "NL": r"netherlands|dutch|amsterdam|荷兰", "BE": r"\bbelgi|比利时", "IS": r"\biceland|reykjanes|冰岛", "NO": r"\bnorway|挪威", "SE": r"\bsweden|瑞典", "PL": r"\bpoland|波兰", "RO": r"romania|罗马尼亚", "RU": r"\brussia|kamchatka|moscow|俄罗斯|俄羅斯|堪察加|莫斯科", "UA": r"ukrain|kyiv|乌克兰",
     "CD": r"dr congo|congo|kinshasa|\bgoma\b|刚果", "ZA": r"south africa|cape town|johannesburg|durban|南非", "KE": r"\bkenya|nairobi|肯尼亚", "NG": r"nigeria\b|lagos|尼日利亚", "ET": r"ethiopia|埃塞俄比亚", "MA": r"morocc|摩洛哥", "EG": r"\begypt|cairo|埃及", "LY": r"\blibya|利比亚", "SD": r"\bsudan|苏丹", "MZ": r"mozambique|莫桑比克", "MW": r"malawi|马拉维", "MG": r"madagascar|马达加斯加", "TZ": r"tanzania|坦桑尼亚", "UG": r"\buganda|乌干达", "RW": r"\brwanda|卢旺达"}
国 = [(a, re.compile(r"(?<![a-z])(?:%s)" % b, re.I)) for a, b in 国.items()]
马 = re.compile(r"malaysia|马来西亚|馬來西亞|大马|我国|bomba\b|\bnadma\b|metmalaysia|\bjkm\b|\bpps\b", re.I)


def 看(题, 译, 本地):
    """回 (种类, 国家两个字母, 州或空)。不是天灾回 None。"""
    文 = 题 + " " + (译 or "")
    种 = next((a for a, r in 种类 if r.search(题)), "")
    if not 种 or 不算.search(文):
        return None
    if 本地 in ("MY", "WW", "SG"):
        for a, r in 州:
            if r.search(题):
                return 种, "MY", a
    if 马.search(题):
        return 种, "MY", ""
    中 = [(m.start(), a) for a, r in 国 for m in [r.search(文)] if m]
    if 中:
        return 种, min(中)[1], ""
    return (种, 本地, "") if 本地 != "WW" else (种, "", "")
