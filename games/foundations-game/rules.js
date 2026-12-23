(function(){
'use strict';
const data={
 ip:[
  {q:'软件著作权通常自何时产生？',choices:['软件开发完成时自动产生（依法享有）','必须先登记才产生','必须先发表才产生','软件上线销售后才产生'],answer:'软件开发完成时自动产生（依法享有）',hint:'登记通常是证明/管理手段，不是软件著作权产生的一般前提。',derive:'按我国著作权制度的一般规则，作品著作权自作品创作完成时产生；软件著作权也通常自软件开发完成之日起产生。登记可作为权利证明材料，但不是权利产生的普遍前提。具体权属还要看委托、职务开发等事实和适用规则。'},
  {q:'在职员工执行单位工作任务开发的软件，著作权归属最应先核查？',choices:['法律规定、劳动/委托约定及实际开发关系','软件文件名','代码行数','是否使用开源编辑器'],answer:'法律规定、劳动/委托约定及实际开发关系',hint:'职务软件、委托开发等场景要结合规定和约定判断，不能只看一个表面因素。',derive:'软件权属需结合开发关系、任务性质、合同约定及相关法律规定判断。不能仅凭“谁写了代码”、文件名或工具推断。实际项目应核对劳动合同、委托合同、项目任务及权属条款。'},
  {q:'未经许可复制、发行他人享有著作权的软件，主要涉及？',choices:['著作权侵权风险','标准兼容问题','网络拥塞','软件测试覆盖率'],answer:'著作权侵权风险',hint:'复制和发行是著作权相关权利的典型利用行为。',derive:'软件受著作权保护。未经许可实施受专有权控制的复制、发行等行为可能构成侵权，除非适用法定许可、合理使用或其他合法依据。开源软件也有许可证条件，不能简单理解为“无版权、随便用”。'},
  {q:'开源软件“可免费获取”是否意味着可以无条件删除许可证声明并闭源再发布？',choices:['不一定，必须遵守对应许可证条款','一定可以','只要改文件名即可','只要不收费即可'],answer:'不一定，必须遵守对应许可证条款',hint:'开源许可仍可能要求保留声明、提供源码或以兼容许可分发。',derive:'开源不等于无条件放弃权利。不同许可证对署名、保留版权声明、源代码提供、修改说明、再分发和专利条款要求不同。使用前应识别依赖许可证并核验兼容性；具体合规应由项目负责人/法务确认。'}
 ],
 standard:[
  {q:'国际标准化组织 ISO 的英文全称是？',choices:['International Organization for Standardization','International Systems Office','Institute of Software Operations','Internet Standards Organization'],answer:'International Organization for Standardization',hint:'常见缩写是 ISO，注意其正式英文全称。',derive:'ISO 的正式英文全称为 International Organization for Standardization（国际标准化组织）。不要与 IEC（国际电工委员会）或 ITU（国际电信联盟）混淆。'},
  {q:'IEC 主要与哪一领域的国际标准化相关？',choices:['电工、电子及相关技术','国际贸易仲裁','软件著作权登记','互联网域名分配'],answer:'电工、电子及相关技术',hint:'I 与 E 分别可帮助联想到 International、Electrotechnical。',derive:'IEC 是 International Electrotechnical Commission（国际电工委员会），主要制定电工、电子及相关技术领域国际标准。ISO 与 IEC 在信息技术等领域有联合工作。'},
  {q:'标准编号中，“GB/T”通常表示？',choices:['推荐性国家标准','强制性国家标准','行业内部草案','国际专利编号'],answer:'推荐性国家标准',hint:'“/T”对应推荐性质；强制性国家标准常用 GB。',derive:'GB 为国家标准代号，GB/T 中 T 表示推荐性国家标准；强制性国家标准通常标为 GB。实际应用应查看标准现行状态及具体适用要求。'},
  {q:'“interoperability”在软件/系统语境中最接近？',choices:['互操作性','可维护性','可移植性','机密性'],answer:'互操作性',hint:'强调不同系统或组件能协同交换和使用信息。',derive:'interoperability 指互操作性，即不同系统、产品或组件能够交换信息并协同使用。portability 是可移植性，maintainability 是可维护性，confidentiality 是机密性。'},
  {q:'“backward compatibility”最接近哪一含义？',choices:['向后兼容性','向前保密性','反向工程','备份一致性'],answer:'向后兼容性',hint:'新版本仍能兼容旧版本的接口、数据或客户端。',derive:'backward compatibility 指向后兼容：较新版本仍可与旧版本的接口、数据格式或客户端协作。它不等于反向工程（reverse engineering），也不等于备份。'},
  {q:'“availability”作为信息安全属性，通常译为？',choices:['可用性','可审计性','可移植性','可维护性'],answer:'可用性',hint:'合法用户在需要时能访问系统和数据。',derive:'信息安全 CIA 三性常见译法：confidentiality 机密性、integrity 完整性、availability 可用性。可用性要求系统和数据在需要时可供授权用户使用。'}
 ]
};
window.FOUNDATIONS_RULES={data};
})();
