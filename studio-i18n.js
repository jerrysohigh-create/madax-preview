'use strict'
const studioLocales = {
  'zh-Hans': { home:'index.html', suffix:'SC', column:1 },
  'zh-Hant': { home:'zh-tw.html', suffix:'TC', column:2 },
  en: { home:'en.html', suffix:'EN', column:3 }
}
const studioCopy = `
risk|风险与使用须知|風險與使用須知|Risks and limitations
home|返回官网|返回官網|Back to site
demo|节点演示|節點示範|Node demo
account|个人中心|個人中心|My account
sandbox|本地演示 · 无真实转账，记录仅限当前标签页。|本機示範 · 無真實轉帳，紀錄僅限目前分頁。|Local demo · No real wallet or transfers. Records clear when you close this tab.
walletAction|连接钱包|連接錢包|Connect Wallet
connect|模拟连接|模擬連接|Try wallet
pick|选择模拟钱包|選擇模擬錢包|Choose a demo wallet
pickInfo|仅模拟体验，不会打开钱包或请求签名。|僅供模擬，不會開啟錢包或要求簽署。|Demo only. No wallet launch or signature request.
available|选择钱包|選擇錢包|Choose a wallet
recent|最近使用|最近使用|Recent
aboutWallet|钱包有什么用？|錢包有什麼用途？|What is a wallet?
identityTitle|用地址识别身份|用地址識別身分|Your digital identity
identityHelp|钱包可以管理地址，并由你确认是否向应用证明地址的控制权。|錢包可以管理地址，由你決定是否向應用程式證明地址的控制權。|A wallet manages addresses. You decide whether to prove control of an address to an app.
controlTitle|连接与转账分开|連接與轉帳分開|You stay in control
controlHelp|本页只展示连接流程。不会转账，也不需要输入助记词、私钥或密码。|本頁僅展示連接流程。不會轉帳，也不需要輸入助記詞、私鑰或密碼。|This preview never transfers funds or asks for a recovery phrase, private key or password.
demoAccount|选择模拟身份|選擇模擬身分|Choose a demo profile
profileHelp|身份仅在当前标签页使用。选择同一身份会保留之前的模拟订单。|身分僅在目前分頁使用。選擇同一身分會保留先前的模擬訂單。|Profiles stay in this tab. Selecting the same profile keeps its demo orders.
backWallet|返回钱包列表|返回錢包清單|Back to wallets
demoOnly|模拟体验|模擬體驗|Demo only
switch|切换钱包|切換錢包|Switch wallet
disconnect|断开连接|中斷連接|Disconnect
current|当前|目前|Active
linked|已绑定|已綁定|Linked
open|未绑定|未綁定|Unlinked
bind|确认推荐关系|確認推薦關係|Confirm referrer
verify|核对推荐人|核對推薦人|Review referrer
me|我的模拟地址|我的模擬地址|My demo address
parent|直属推荐人|直屬推薦人|Direct referrer
warning|请核对双方身份。确认后，本次演示中不能更改推荐人。首期方案不支持钱包丢失后的人工迁移。|請核對雙方身分。確認後，本次示範中不能變更推薦人。首期方案不支援錢包遺失後人工移轉。|Check both IDs. This link cannot be changed during the demo. The proposal does not support manual migration if a wallet is lost.
accept|我已核对并同意本次绑定|我已核對並同意本次綁定|I verified both IDs and agree to this link
cancel|取消|取消|Cancel
close|关闭|關閉|Close
detail|节点详情|節點詳情|Node overview
sample|社群节点样卡|社群節點樣卡|Sample community node
about|每份代表一条模拟节点登记记录。正式准入、设备要求和退款规则待确认。|每份代表一筆模擬節點登記紀錄。正式准入、裝置要求與退款規則待確認。|Each unit represents a demo node registration. Eligibility, hardware and refund rules are under review.
limits|本演示不发放代币或算力，不代表接单资格或收益。|本示範不發放代幣或算力，不代表接單資格或收益。|No tokens, compute credits, jobs or returns are granted.
cap|首期上限|首期上限|Phase one cap
left|模拟剩余|模擬剩餘|Demo slots left
unit|每份计价|每份計價|Value per node
build|配置节点|設定節點|Configure nodes
count|节点份数|節點份數|Nodes
less|减少份数|減少份數|Decrease quantity
more|增加份数|增加份數|Increase quantity
invalid|请输入可用范围内的整数份数。|請輸入可用範圍內的整數份數。|Enter a whole number within the available range.
full|模拟名额已满|模擬名額已滿|Demo capacity reached
rate|示例汇率|範例匯率|Sample rate
value|分配总量|分配總量|Total allocation
fees|手续费|手續費|Fees
unknown|待定，试算未计入|待定，試算未計入|Pending · excluded
total|模拟支付|模擬支付|Simulated payment
review|预览订单|預覽訂單|Review order
confirm|确认模拟订单|確認模擬訂單|Confirm demo order
split|四池分配|四池分配|Allocation
pool|底池|底池|Base pool
team|团队奖励|團隊獎勵|Team pool
lp|LP 预留|LP 預留|LP reserve
eco|生态建设|生態建設|Ecosystem
flow|按提案，USDT 进入金库，MHA 从金库分至四池。个人钱包不直接收到 MHA。|依提案，USDT 進入金庫，MHA 從金庫分至四池。個人錢包不直接收到 MHA。|Under the proposal, USDT goes to the treasury. MHA goes from the treasury to four pools, not to the user.
outcome|模拟结果|模擬結果|Demo outcome
send|提交模拟订单|提交模擬訂單|Submit demo order
success|模拟成功|模擬成功|Demo complete
failed|模拟失败|模擬失敗|Demo failed
rejected|已取消|已取消|Cancelled
pending|模拟确认中|模擬確認中|Demo pending
successInfo|已更新本地记录，没有发生真实转账。|已更新本機紀錄，沒有發生真實轉帳。|Local records updated. No funds moved.
failedInfo|示例报价已过期，未扣减名额。可返回重新试算。|範例報價已過期，未扣減名額。可返回重新試算。|Simulated quote expired. No slots used. Return to try again.
rejectedInfo|模拟签名被拒绝，未扣减名额。|模擬簽名遭拒，未扣減名額。|Simulated signature declined. No slots used.
pendingInfo|正在模拟确认。离开此页面后可在个人中心查看结果。|正在模擬確認。離開此頁面後可在個人中心查看結果。|Simulating confirmation. Track the result in your account.
history|订单记录|訂單紀錄|Order history
empty|当前模拟钱包还没有订单。|目前模擬錢包尚無訂單。|No orders for this demo wallet yet.
login|选择一个模拟钱包，查看推荐关系和本次演示记录。|選擇一個模擬錢包，查看推薦關係和本次示範紀錄。|Choose a demo wallet to see its referrer and session activity.
done|已登记份数|已登記份數|Registered nodes
spent|累计模拟支付|累計模擬支付|Simulated total paid
all|全部状态|全部狀態|All statuses
none|没有符合条件的记录。|沒有符合條件的紀錄。|No matching orders.
order|订单详情|訂單詳情|Order details
id|模拟订单号|模擬訂單號|Demo order ID
time|创建时间|建立時間|Created
status|订单状态|訂單狀態|Order status
back|返回记录|返回紀錄|Back to orders
missing|本次会话中找不到这笔订单。|本次工作階段中找不到這筆訂單。|This order is unavailable in the current session.
retry|重新配置|重新設定|Configure again
preview|预计分配，未入账|預計分配，未入帳|Preview only · not credited
view|查看详情|查看詳情|View details
storage|浏览器存储不可用，刷新后演示记录将丢失。|瀏覽器儲存不可用，重新整理後示範紀錄將遺失。|Storage unavailable. Reloading clears this demo.
`.trim().split('\n').map(row=>row.split('|'))
