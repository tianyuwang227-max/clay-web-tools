// 所有工具都统一放在这里。
// 以后你想添加新网站，只要复制一个对象，然后修改 name、url、category 等字段。
const services = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    url: "https://chatgpt.com/",
    category: "英语学习",
    description: "用于雅思写作、口语练习、资料整理和代码辅助。",
    tags: ["AI", "雅思", "写作", "口语", "代码"],
    icon: "https://chatgpt.com/favicon.ico",
    initials: "AI",
    featured: true
  },
  {
    id: "babel-english",
    name: "巴别英语",
    url: "https://www.babelabc.com/",
    category: "英语学习",
    description: "看视频学英语，适合听力输入和日常表达积累。",
    tags: ["英语", "视频", "听力", "口语"],
    icon: "https://www.babelabc.com/favicon.ico",
    initials: "巴",
    featured: true
  },
  {
    id: "guixue-pinya",
    name: "学为贵拼鸭",
    url: "https://www.guixue.com/apps/word/detail/recommend/11320",
    category: "英语学习",
    description: "用于雅思词汇、单词拼写和备考训练入口。",
    tags: ["雅思", "词汇", "单词", "拼写"],
    icon: "https://www.guixue.com/favicon.ico",
    initials: "学",
    featured: true
  },
  {
    id: "ieltscb",
    name: "雅思机考网",
    url: "https://www.ieltscb.com/",
    category: "英语学习",
    description: "剑桥雅思阅读真题和机考练习入口。",
    tags: ["雅思", "阅读", "真题", "机考"],
    icon: "https://www.ieltscb.com/favicon.ico",
    initials: "雅",
    featured: true
  },
  {
    id: "parental-vs-school",
    name: "Parental vs. School",
    url: "https://www.google.com/search?q=Parental+vs.+School+English+article",
    category: "英语学习",
    description: "英语文章或阅读素材入口，后续可以替换成你的原始链接。",
    tags: ["英语", "阅读", "文章", "素材"],
    initials: "PS"
  },
  {
    id: "cloudflare-dashboard",
    name: "Cloudflare Dashboard",
    url: "https://dash.cloudflare.com/",
    category: "其他工具",
    description: "管理网站、域名、Pages 部署和 Cloudflare 服务。",
    tags: ["网站", "部署", "域名", "Cloudflare"],
    icon: "https://dash.cloudflare.com/favicon.ico",
    initials: "CF",
    featured: true
  },
  {
    id: "github-27-max",
    name: "GitHub: 27-max",
    url: "https://github.com/tianyuwang2/27-max",
    category: "其他工具",
    description: "打开你的 GitHub 项目仓库。",
    tags: ["GitHub", "代码", "仓库", "项目"],
    icon: "https://github.githubassets.com/favicons/favicon.svg",
    initials: "GH",
    featured: true
  }
];
