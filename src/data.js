export const lessons = [
  {
    id: 'lru', category: '数据结构 / 缓存策略', title: 'LRU 缓存如何淘汰旧数据', short: '最近最少使用的那一项，为什么会被移出？', summary: '跟踪一次访问序列，亲手改变缓存容量，看看 O(1) 查找与淘汰怎样配合。', image: 'assets/lru-illustration.svg', imageAlt: '原创缓存队列插画：热键向前移动，冷键等待淘汰', duration: '约 4 分钟', kind: 'lru',
    steps: [
      {kicker:'01 / 建立直觉', title:'缓存只有这么多位置', body:'把缓存想成一排有限的座位。新数据可以进来，但满员时必须腾出一个位置。LRU 记住最近谁被使用过。'},
      {kicker:'02 / 访问命中', title:'用过的键移到最前面', body:'访问 B 命中缓存。它变成「最近使用」，移到队首；其他键相对后移。队首始终是最新，队尾是最久未用。', action:{type:'access',key:'B'}},
      {kicker:'03 / 缓存未命中', title:'新键进来，最冷的键离开', body:'访问 D 时它还不在缓存中。容量已满，于是移除队尾的最久未使用项，再把 D 放到队首。', action:{type:'access',key:'D'}},
      {kicker:'04 / 调整模型', title:'容量改变，结果也会变', body:'试着调小或调大容量，再逐个重放访问序列。容量小会更频繁地淘汰；容量更大通常能保留更多近期数据。', tune:'capacity'},
      {kicker:'05 / 预测验证', title:'如果接下来访问 A？', body:'根据当前队列，预测访问 A 是命中还是未命中？试着选一个答案。', challenge:true}
    ],
    challenge:{question:'按照右侧当前状态，下一次访问 A 会怎样？',options:['命中：A 已在缓存中','未命中：A 不在缓存中'],answer:0,explain:'没错，A 仍在缓存里。命中后 A 会移到队首。'}
  },
  {
    id: 'tcp', category: '网络 / 连接建立', title: 'TCP 三次握手', short: '两个端点怎样确认彼此都准备好了？', summary: '沿着客户端与服务器之间的三条消息前进，观察连接状态与序列号如何对齐。', image:'assets/tcp-illustration.svg', imageAlt:'原创客户端与服务器握手时序插画', duration:'约 3 分钟', kind:'tcp',
    steps:[
      {kicker:'01 / 初始状态',title:'双方还没有连接',body:'客户端想建立一条可靠连接。开始前，两端各自处于等待状态，还没有确认对方能否收发。'},
      {kicker:'02 / SYN',title:'客户端发出连接请求',body:'客户端发送 SYN，并带上自己的初始序列号。它告诉服务器：「我想建立连接；这是我发送数据的起点。」',action:{type:'tcp',index:1}},
      {kicker:'03 / SYN + ACK',title:'服务器确认，并给出自己的起点',body:'服务器确认收到了客户端的序列号，同时发送自己的 SYN。两件事合并在第二条消息里。',action:{type:'tcp',index:2}},
      {kicker:'04 / ACK',title:'客户端确认服务器的起点',body:'客户端回送 ACK。双方都收到对方的确认后，连接建立，可以开始传输数据。',action:{type:'tcp',index:3}},
      {kicker:'05 / 试着推演',title:'为什么不能只发两条消息？',body:'第三条确认让服务器知道：客户端收到了服务器的回应。试试选出第三条消息主要带来的信息。',challenge:true}
    ],
    challenge:{question:'第三次 ACK 最关键地让服务器知道什么？',options:['客户端已经收到服务器的 SYN + ACK','服务器已经收到客户端的第一条 SYN'],answer:0,explain:'对。第三条 ACK 让服务器确认自己的回应已到达客户端。'}
  },
  {
    id:'pump', category:'机械系统 / 流体运动', title:'离心泵如何推动水流', short:'叶轮的旋转，怎样变成连续的流动？', summary:'沿着吸入、加速与扩压路径观察水流，并调整转速看示意流速如何改变。', image:'assets/pump-illustration.svg', imageAlt:'原创离心泵剖面插画，展示入口、叶轮和蜗壳', duration:'约 4 分钟', kind:'pump',
    steps:[
      {kicker:'01 / 看清部件',title:'先认出入口与叶轮',body:'液体从泵眼附近进入。叶轮叶片随轴旋转，对流体做功；外壳蜗形流道再把流体引向出口。'},
      {kicker:'02 / 吸入',title:'液体进入叶轮中心',body:'叶轮中心的流体被带向外缘，入口附近形成较低压力区域，外部液体在压差作用下补入。',action:{type:'pump',index:1}},
      {kicker:'03 / 加速',title:'旋转叶片把能量交给液体',body:'流体随叶轮向外运动，速度和能量增加。图中的流线表示方向，不代表真实流场计算。',action:{type:'pump',index:2}},
      {kicker:'04 / 压力上升',title:'蜗壳让流动汇集到出口',body:'流道截面逐渐变化，部分速度能转化为压力能，流体从出口离开。泵的实际性能还取决于设计和系统工况。',action:{type:'pump',index:3},tune:'speed'},
      {kicker:'05 / 概念检查',title:'转速提高会怎样？',body:'在一定范围、泵与系统条件不变的简化情况下，提高转速通常会增大流量与扬程；真实工作点仍由泵曲线和管路共同决定。',challenge:true}
    ],
    challenge:{question:'在这个简化示意里，转速从 60 提高到 90，流动强度会？',options:['增强','减弱'],answer:0,explain:'是增强。这里只表达定性趋势，不是工程性能曲线或设计计算。'}
  }
];

export const accessSequence = ['A','B','C','B','D','A','E'];

export function applyLruAccess(queue, key, capacity) {
  const next = queue.filter(item => item !== key);
  const hit = queue.includes(key);
  next.unshift(key);
  const evicted = next.length > capacity ? next.pop() : null;
  return {queue: next, hit, evicted};
}

export function replayLru(capacity=3) {
  let queue=[];
  return accessSequence.map(key => {
    const result=applyLruAccess(queue,key,capacity);
    queue=result.queue;
    return {key,...result};
  });
}
