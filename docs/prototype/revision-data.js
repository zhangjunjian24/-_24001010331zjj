/* ???docs/prototype/revision-data.js???????????24001010331????2026-12-09??????????????????? */
const ZHANG_PROTOTYPES = [
  {
    "id": "home",
    "title": "首页 / 探索入口",
    "page": "index.html",
    "task": "选择学习入口",
    "structure": "上部左右主视觉，下部三路线，再接书页和创作",
    "mobile": "窄屏：文案→插画→路线单列→继续阅读→创作",
    "src": "revision/home.svg"
  },
  {
    "id": "list",
    "title": "课程列表 / 检索目录",
    "page": "list.html",
    "task": "查找和筛选课程",
    "structure": "固定左路线导航，右侧紧凑工具栏与课程目录",
    "mobile": "窄屏：分类折叠为顶部筛选；卡片单列；保留搜索与分页",
    "src": "revision/list.svg"
  },
  {
    "id": "detail-shanhai",
    "title": "山海路线详情",
    "page": "detail.html?id=有效ID",
    "task": "阅读故事并完成互动",
    "structure": "左任务栏20%，右秘境场景80%，下方横向图鉴信息",
    "mobile": "窄屏：任务栏折叠→场景→正文→任务；图鉴信息按两列显示",
    "src": "revision/detail-shanhai.svg"
  },
  {
    "id": "detail-lunyu",
    "title": "友爱路线详情",
    "page": "detail.html?id=有效ID",
    "task": "阅读故事并完成互动",
    "structure": "全宽横卷，三张情境引导，再以居中窄正文阅读",
    "mobile": "窄屏：横卷→可折叠情境提示→单列对话和回应，不横向挤压三卡",
    "src": "revision/detail-lunyu.svg"
  },
  {
    "id": "detail-fables",
    "title": "寓言路线详情",
    "page": "detail.html?id=有效ID",
    "task": "阅读故事并完成互动",
    "structure": "全宽夜场标题与情节带，下方左正文62%、右线索38%",
    "mobile": "窄屏：戏台标题→短场景→情节线索→单列正文与任务，取消固定侧栏",
    "src": "revision/detail-fables.svg"
  },
  {
    "id": "reading",
    "title": "发现之书 / 展开书页",
    "page": "reading.html",
    "task": "读当前页和留下发现",
    "structure": "左窄目录，中部双页，右当页任务，不重复课程卡片",
    "mobile": "窄屏：卷目录折叠→单页正文→当页任务→翻页；任务跟随书页变化",
    "src": "revision/reading.svg"
  },
  {
    "id": "reading-types",
    "title": "发现之书 / 五类书页",
    "page": "reading.html",
    "task": "让每页的内容与动作不同",
    "structure": "五类书页：场景、原句、比较、任务、成果",
    "mobile": "窄屏：同页内容保持语义顺序，比较改为上下两块，按来源标签区分",
    "src": "revision/reading-types.svg"
  },
  {
    "id": "studio",
    "title": "奇幻画坊 / 创作工作区",
    "page": "studio.html",
    "task": "绘画、保存和下载",
    "structure": "紧凑顶工具栏，窄画具栏，中央大画布，右辅助面板",
    "mobile": "窄屏：工具横排→画布→折叠保存面板；指针位置按实际画布换算",
    "src": "revision/studio.svg"
  },
  {
    "id": "gallery",
    "title": "作品画廊 / 重点作品与展墙",
    "page": "gallery.html",
    "task": "欣赏作品和查看说明",
    "structure": "不对称重点作品区，再以不同画幅构成展墙，减少课程式摘要",
    "mobile": "窄屏：重点作品→说明→筛选→单列或双列展墙；DOM顺序与键盘顺序一致",
    "src": "revision/gallery.svg"
  },
  {
    "id": "notes",
    "title": "发现笔记 / 索引列表编辑",
    "page": "notes.html",
    "task": "查找、记录和编辑发现",
    "structure": "三栏记录本：左索引，中列表，右宽编辑区，不复用课程卡片",
    "mobile": "窄屏：索引收起；先列表，选中进入编辑；可返回列表，未保存切换有提醒",
    "src": "revision/notes.svg"
  },
  {
    "id": "profile",
    "title": "个人中心 / 学习概览",
    "page": "profile.html",
    "task": "回看进展并继续学习",
    "structure": "左档案导航，右继续阅读、概览统计、学习趋势和成果预览",
    "mobile": "窄屏：档案缩成摘要→继续阅读→概览→趋势→作品；分区改为折叠菜单",
    "src": "revision/profile.svg"
  },
  {
    "id": "login",
    "title": "登录 / 单张读者卡",
    "page": "login.html",
    "task": "快速登录并返回原页面",
    "structure": "居中窄表单，装饰在边角，取消半屏宣传插画",
    "mobile": "窄屏：单张全宽卡，装饰缩小；错误提示紧邻字段，支持键盘",
    "src": "revision/login.svg"
  },
  {
    "id": "register",
    "title": "注册 / 账号资料",
    "page": "register.html",
    "task": "分步注册普通读者",
    "structure": "左步骤说明约27%，右宽表单约73%，第二步含验证码与隐私确认",
    "mobile": "窄屏：说明缩成步骤条→当前步表单；上一步保留字段值，不单独创建后台管理员",
    "src": "revision/register.svg"
  },
  {
    "id": "register-password",
    "title": "注册 / 密码确认",
    "page": "register.html",
    "task": "分步注册普通读者",
    "structure": "左步骤说明约27%，右宽表单约73%，第二步含验证码与隐私确认",
    "mobile": "窄屏：说明缩成步骤条→当前步表单；上一步保留字段值，不单独创建后台管理员",
    "src": "revision/register-password.svg"
  },
  {
    "id": "about",
    "title": "关于 / 叙事与来源索引",
    "page": "about.html",
    "task": "理解理念并查证来源",
    "structure": "纵向章节叙事，右页内索引，来源条目和FAQ不堆成相同卡片",
    "mobile": "窄屏：索引折叠为跳转目录，章节单列；保留链接和展开状态",
    "src": "revision/about.svg"
  },
  {
    "id": "mobile",
    "title": "窄屏 / 阅读画坊笔记",
    "page": "多个页面",
    "task": "验证关键工作区在窄屏的重排",
    "structure": "三张390px示意：阅读线性、画布优先、笔记列表与编辑切换",
    "mobile": "此图为独立窄屏原型，不代表桌面SVG自动响应式",
    "src": "revision/mobile.svg"
  }
]
