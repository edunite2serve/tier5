#!/usr/bin/env python3
# Complete public-facing content for remaining 12 languages: zh, om, ar, hi, mg, ur, pa, tl, tpi, bn, rn, ny
import json
T = json.load(open("scripts/i18n-translations.json"))
def add(loc, d):
    T.setdefault(loc, {}); T[loc].update(d)

# ---- CHINESE (zh) ----
add("zh", {
"auth.proceedLogin":"前往登录","auth.loginRequired":"需要 FARM STEW 门户登录",
"auth.signInSubtitle":"输入您的凭据以访问管理系统。","auth.resetSubtitle":"输入您的邮箱，我们将发送安全重置链接。",
"auth.showPassword":"显示密码","auth.hidePassword":"隐藏密码","auth.welcomeBack":"欢迎回来",
"auth.resetSent":"重置说明已发送","auth.resetSentDesc":"请查看收件箱获取安全链接。","auth.superadminAccount":"超级管理员账户",
"auth.resetPassword":"重置密码","auth.email":"电子邮箱","auth.password":"密码","auth.rememberMe":"记住我","auth.forgotPassword":"忘记密码？","auth.sendResetLink":"发送链接","auth.backToSignIn":"返回登录",
"auth.signInFailed":"登录失败","auth.enterPassword":"请输入密码。","auth.heroLine1":"消除饥饿。","auth.heroLine2":"拯救生命。","auth.heroLine3":"恢复希望。",
"auth.heroDesc":"管理三年期项目提案、社区参与、家庭认证、监测、预算和报告 — 跨越国家、地区和社区。",
"auth.statCountries":"国家","auth.statCommunities":"社区","auth.statHouseholds":"家庭","auth.passwordLabel":"密码",
"landing.subtitle":"三年期项目申请","landing.title":"FARM STEW 项目申请",
"landing.description":"数字化的提案录入。提交项目详情，获取目标社区 GPS 坐标，并生成认证的 PDF/Word 文档。",
"landing.footerOrg":"FARM STEW International • 项目与提案管理系统","landing.wizardBadge":"交互式提案向导",
"landing.formTitle":"FARM STEW 项目申请表","landing.formDesc":"完成所有部分，获取社区 GPS，并下载认证的 PDF/Word 导出文件。",
"landing.close":"关闭","landing.applyNow":"立即申请","landing.apply":"申请","landing.submitProposal":"提交项目提案","landing.staffPortal":"员工门户访问",
"showcase.heroBadge2":"3 年周期框架","showcase.heroDesc":"为农村和弱势家庭配备丰盛生活的秘诀：有机农业、植物营养、卫生、企业和水净化的实践培训，以实现可持续的社区认证。",
"showcase.exploreLink":"探索 3 年模式与成果 ↓","showcase.sectionOutputs":"第 11 节：项目产出","showcase.sectionMethodology":"第 13 节：方法论","showcase.sectionIncentives":"第 13.7 节：认证社区激励",
"showcase.outcomesSub":"通过对每个注册家庭进行严格的基线和终线评估来衡量。","showcase.problemLabel":"问题：","showcase.outcomeLabel":"成果：","showcase.outputLabel":"产出",
"showcase.outcome1.problem":"5 岁以下儿童中 1/5 患有严重营养不良。","showcase.outcome1.result":"到第 3 年，100% 的目标人口通过多样化的植物性菜园和种子安全获得良好营养。",
"showcase.outcome2.problem":"可预防的水源性和卫生相关疾病威胁儿童生存。","showcase.outcome2.result":"100% 的目标人口存活，特别是 5 岁以下儿童，通过简易洗手设施、水净化和卫生。",
"showcase.outcome3.problem":"三分之二的极端贫困者是储蓄工具有限的自给农民。","showcase.outcome3.result":"100% 的注册家庭参与村级储蓄和贷款协会 (VSLA) 和盈利的微型企业。",
"showcase.outcome4.problem":"抑郁、家庭暴力、物质成瘾和月经健康污名。","showcase.outcome4.result":"无暴力家庭、每周聚会、女学生可重复使用的月经卫生用品，以及减少成瘾。",
"showcase.outcome5.problem":"传统外部援助经常滋生依赖并破坏当地主动性。","showcase.outcome5.result":"衡量的可持续进展在正式 FARM STEW 家庭认证后 2 整年保持活跃并有记录。",
"showcase.cycleSub":"结构化的渐进式辅导模式，使 1 名培训师在 3 年内影响 10 个社区（500 个家庭）。",
"showcase.year1.item1":"培训师每周辅导 <strong>4 个社区</strong>（周一、二、三、四）共 48 周。","showcase.year1.item2":"每个社区注册 50 个家庭并签署承诺表。","showcase.year1.item3":"每个社区对 &ge; 40 个家庭进行基线调查。","showcase.year1.item4":"年终评估以认证满足所有 FARM STEW 标准的家庭。",
"showcase.year2.item1":"继续辅导 <strong>4 个 Y1 社区每月 1 天</strong>（志愿者处理每周跟进）。","showcase.year2.item2":"启动 <strong>3 个新社区</strong>（E、F、G）每周培训（每年 48 次访问）。","showcase.year2.item3":"监管下的活跃社区总数扩大到 7 个。",
"showcase.year3.item1":"Y1 社区每 3 个月进行一次可持续性检查访问。","showcase.year3.item2":"Y2 社区每月 1 天访问。","showcase.year3.item3":"启动 <strong>最后 3 个社区</strong>（H、I、J）进行 48 周培训。","showcase.year3.item4":"最终影响评估和正式的 <strong>80% 社区认证</strong> 颁发。",
"showcase.outputsHeading":"认证家庭和社区的 9 项核心产出","showcase.outputsSub":"通过培训记录和认证审计收集的清晰、可验证的里程碑。",
"showcase.output1.title":"高产菜园和农场","showcase.output1.desc":"堆肥堆、覆盖、种子保存、有机苗圃和双挖床。",
"showcase.output2.title":"儿童营养和健康体重","showcase.output2.desc":"正常 MUAC，无双侧水肿，强化粥和母乳喂养至两岁。",
"showcase.output3.title":"改善家庭卫生","showcase.output3.desc":"带肥皂的简易洗手设施、垃圾坑、节能炉灶、晾碗架和清洁厕所。",
"showcase.output4.title":"安全水净化","showcase.output4.desc":"煮沸、太阳能消毒 (SODIS)、木炭过滤和加盖储水。",
"showcase.output5.title":"村级储蓄和贷款 (VSLA)","showcase.output5.desc":"正式的社区储蓄团体、共同投资基金和透明记账。",
"showcase.output6.title":"家庭企业 (IGA)","showcase.output6.desc":"大豆加工、农业增值、小规模养殖和家庭企业。",
"showcase.output7.title":"月经卫生管理","showcase.output7.desc":"为母亲和女学生（11-15 岁）提供的可重复使用洗涤卫生巾套装，确保教育不中断。",
"showcase.output8.title":"家庭幸福与和平","showcase.output8.desc":"每周信仰聚会、节制、无毒家庭和积极的冲突解决。",
"showcase.output9.title":"持续自立","showcase.output9.desc":"持续的季度监测显示毕业后 2 年仍持续遵守认证。",
"showcase.cat.hunger":"消除饥饿","showcase.cat.disease":"预防疾病","showcase.cat.poverty":"减轻贫困","showcase.cat.hope":"恢复希望","showcase.cat.selfreliance":"促进自立",
"showcase.methodologyHeading":"行为改变与社区参与","showcase.methodTot":"培训师培训 (TOT)：","showcase.methodTotDesc":"《丰盛生活秘诀》手册的强化认证、教学技能和现场管理。","showcase.methodVolunteer":"志愿者参与：","showcase.methodVolunteerDesc":"每个社区动员两名当地志愿者，在培训师访问之间维持每周辅导。","showcase.methodEngagement":"全面社区参与：","showcase.methodEngagementDesc":"在签署的合作伙伴谅解备忘录下，不分信仰、种族、性别或婚姻状况为所有人服务。",
"showcase.incentivesHeading":"80% 认证门槛与奖励","showcase.incentivesDesc":"当 <strong>&ge; 80%</strong> 的注册家庭成为认证 FARM STEW 家庭时，社区获得正式认可并有资格获得发展激励：","showcase.incentive1":"受保护的水井","showcase.incentive2":"苗木和苗圃","showcase.incentive3":"脱粒场","showcase.incentive4":"小型企业",
"showcase.ctaHeading":"准备好提交 Boots on the Ground 项目提案了吗？","showcase.ctaDesc":"完成交互式多步骤提案表，为每个社区进行 GPS 定位、年度家庭预测和即时认证的 PDF/Word 导出。","showcase.ctaButton":"打开申请表",
"nav.dashboard":"仪表板","nav.proposals":"提案","nav.implementation":"实施","nav.monitoring":"监测与评估","nav.reports":"报告","nav.communities":"社区","nav.surveys":"实地调查","nav.reminders":"提醒","nav.notifications":"通知","nav.users":"用户","nav.settings":"设置","nav.search":"搜索提案、社区、家庭...",
"communities.title":"社区与家庭","communities.subtitle":"注册、跟踪和认证合作社区与家庭。","communities.certified":"已认证","communities.inProgress":"进行中","communities.households":"家庭","communities.trainer":"培训师","communities.implYear":"实施年份","communities.year":"年","communities.empty":"尚未注册社区","communities.emptyDesc":"提案批准后将显示社区。","communities.loading":"正在加载社区…",
"lang.label":"语言","lang.switch":"切换语言","session.lockedTitle":"会话已锁定","session.lockedDesc":"您因不活动已被登出。请重新登录以继续。","session.signInAgain":"重新登录","session.timeoutWarning":"您的会话将在 {minutes} 分钟后因不活动而到期。继续工作以保持登录。","session.timeoutWarningTitle":"您还在吗？","session.extend":"保持登录",
})

json.dump(T, open("scripts/i18n-translations.json","w"), ensure_ascii=False, indent=2)
print("zh total:", len(T["zh"]))