import { useState, useEffect, useCallback } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceDot, ComposedChart } from "recharts";

/* ═══ NEQSIM PRE-COMPUTED DATA (fallback when backend is unavailable) ═══ */
const FALLBACK = {
  dewT:[228.03,229.14,230.26,231.38,232.63,234.02,235.55,237.26,239.14,241.23,243.54,246.07,248.82,251.79,254.88,257.95,260.55,262.03,261.62,259.69,256.31,251.17,243.12,236.42,230.21,224.81,220.34,216.44,213.21,210.84,209.12,207.89,207.02,206.35,205.83,205.38,204.94,204.43,203.85,203.53,203.30,203.17,203.05,203.02],
  dewP:[1.11,1.22,1.35,1.49,1.67,1.88,2.15,2.49,2.92,3.49,4.24,5.25,6.64,8.61,11.46,15.68,21.85,31.07,40.75,50.32,59.70,68.68,76.59,79.36,79.48,77.87,75.43,72.52,69.56,67.10,65.17,63.72,62.66,61.83,61.18,60.64,60.11,59.50,58.84,58.47,58.21,58.06,57.92,57.88],
  bubT:[203.02,202.91,202.76,202.59,202.40,202.19,201.95,201.68,201.37,201.03,200.65,200.21,199.72,199.16,198.53,197.82,197.01,196.09,195.05,193.86,192.51,190.98,189.23,187.26,185.03,182.51,179.70,176.57,173.12,169.35,165.26,160.88,156.24,151.35,146.27,141.03,135.67,130.23,124.75,119.26],
  bubP:[57.88,57.77,57.59,57.40,57.18,56.94,56.67,56.36,56.01,55.62,55.17,54.67,54.10,53.45,52.72,51.88,50.94,49.86,48.63,47.25,45.68,43.91,41.94,39.75,37.35,34.75,31.96,29.03,26.01,22.95,19.92,16.99,14.23,11.68,9.40,7.40,5.70,4.29,3.15,2.26],
  cb:{T:230.21,P:79.48,Tc:-42.94},
  ct:{T:262.03,P:31.07,Tc:-11.12},
  tp:[
    {n:1,p:10.0,tk:253.44,tc:-19.71},{n:2,p:16.6,tk:258.46,tc:-14.69},
    {n:3,p:23.3,tk:260.94,tc:-12.21},{n:4,p:30.0,tk:261.96,tc:-11.19},
    {n:5,p:36.6,tk:262.00,tc:-11.15},{n:6,p:43.3,tk:261.25,tc:-11.90},
    {n:7,p:50.0,tk:259.78,tc:-13.37},{n:8,p:56.6,tk:257.61,tc:-15.54},
    {n:9,p:63.3,tk:254.53,tc:-18.62},{n:10,p:70.0,tk:250.17,tc:-22.98}
  ],
  // comp:{"nitrogen":0.258178,"CO2":0.493548,"methane":91.812941,
  //   "ethane":4.207966,"propane":1.585725,"i-butane":0.321649,
  //   "n-butane":0.565527,"i-pentane":0.216916,"n-pentane":0.215255,
  //   "n-hexane":0.176911,"n-heptane":0.112991,"n-octane":0.025624,"n-nonane":0.00677}

  comp:{"nitrogen":0.1623,"CO2":0.028,"methane":90.0816,
    "ethane":9.3698,"propane":0.2871,"i-butane":0.0248,
    "n-butane":0.0492,"i-pentane":0.0146,"n-pentane":0.0148,
    "n-hexane":0.0116,"n-heptane":0.0055,"n-octane":0.0013,"n-nonane":0.0011}

  // comp:{"nitrogen":0.6,"CO2":0.2,"methane":87.752782,
  //   "ethane":6.097512,"propane":2.825495,"i-butane":0.411698,
  //   "n-butane":0.856103,"i-pentane":0.3218,"n-pentane":0.390540,
  //   "n-hexane":0.368910,"n-heptane":0.147190,"n-octane":0.014250,"n-nonane":0.013720}

  // comp:{"nitrogen":0.3069,"CO2":0.3816,"methane":86.8762,
  //   "ethane":6.5117,"propane":3,"i-butane":0.5836,
  //   "n-butane":1.0397,"i-pentane":0.393,"n-pentane":0.3851,
  //   "n-hexane":0.2986,"n-heptane":0.1723,"n-octane":0.0425,"n-nonane":0.0018}

    // comp:{"nitrogen":2.4768,"CO2":3.4061,"methane":79.839,
    // "ethane":5.909,"propane":4.416,"i-butane":0.7464,
    // "n-butane":1.8961,"i-pentane":0.5146,"n-pentane":0.5035,
    // "n-hexane":0.2218,"n-heptane":0.0698}

    // comp:{"nitrogen":2.673541,"CO2":1.925446,"methane":65.9583,
    // "ethane":14.901876,"propane":8.603095,"i-butane":1.162013,
    // "n-butane":2.985929,"i-pentane":0.641354,"n-pentane":0.827618,
    // "n-hexane":0.260359,"n-heptane":0.06047}
    
    // comp:{"nitrogen":2.6735,"CO2":1.9254,"methane":88.5411,
    // "ethane":4,"propane":2,"i-butane":0.3,
    // "n-butane":0.3,"i-pentane":0.1,"n-pentane":0.1,
    // "n-hexane":0.03,"n-heptane":0.03}

  // comp:{"nitrogen":0.6,"CO2":0.2,"methane":87.752782,
  //   "ethane":6.097512,"propane":2.825495,"i-butane":0.411698,
  //   "n-butane":0.856103,"i-pentane":0.3218,"n-pentane":0.390540,
  //   "2,2-dimethylbutane":0.015363,"2,3-dimethylbutane":0.022223,"2-Methylpentane":0.101938,
  //   "3-methylpentane":0.055924,"n-hexane":0.103642,"benzene":0.020027,
  //   "methylcyclopentane":0.004461,"cyclohexane":0.045331,"2,2-dimethylpentane":0.048801,
  //   "2,4-dimethylpentane":0.00113,"2,3-dimethylpentane":0.001457,"2-methylhexane":0.015946,
  //   "3-methylhexane":0.010432,"n-heptane":0.016622,"toluene":0.006726,
  //   "11-DM-cy-C5":0.002597,"cis-1,3-Dimethylcyclopentane":0.004204,"ethylcyclopentane":0.001359,
  //   "trans-1,2-dimethylcyclopentane":0.006764,"1,trans-3-dimethylcyclopentane":0.003544,"methylcyclohexane":0.027609,
  //   "2,2-dimethylhexane":0.000889,"2,3-dimethylhexane":0.000546,"2,4-dimethylhexane":0.000655,
  //   "2,5-dimethylhexane":0.000566,"3,3-dimethylhexane":0.000257,"2,3,4-trimethylpentane":0.000207,
  //   "2-methylheptane":0.001525,"3-methylheptane":0.001702,"4-methylheptane":0.000716,
  //   "n-octane":0.001257,"m-Xylene":0.000094,"o-Xylene":0.000094,
  //   "p-Xylene":0.000094,"ethylbenzene":0.0002,"1,1-dimethylcyclohexane":0.000277,
  //   "trans-1,2-Dimethylcyclohexane":0.000747,"ethylcyclohexane":0.001189,"1,2,4-trimethylcyclopentane":0.000719,
  //   "cis-1,4-Dimethylcyclohexane":0.0018,"1,1,3-trimethylcyclopentane":0.000716,
  //   "n-nonane":0.006942,"nC10":0.006778}  

  // comp:{"nitrogen":0.258178,"CO2":0.493548,"methane":91.812941,
  //   "ethane":4.207966,"propane":1.585725,"i-butane":0.565527,
  //   "n-butane":0.321649,"i-pentane":0.215255,"n-pentane":0.2169166,
  //   "2,2-dimethylbutane":0.007367456,"2,3-dimethylbutane":0.010657068,"2-Methylpentane":0.048884367,
  //   "3-methylpentane":0.026818472,"n-hexane":0.049701432,"benzene":0.009604044,
  //   "methylcyclopentane":0.002139499,"cyclohexane":0.021738662,"2,2-dimethylpentane":0.037462383,
  //   "2,4-dimethylpentane":0.000867326,"2,3-dimethylpentane":0.001118489,"2-methylhexane":0.012241088,
  //   "3-methylhexane":0.008007871,"n-heptane":0.012759775,"toluene":0.005162891,
  //   "11-DM-cy-C5":0.001993224,"cis-1,3-Dimethylcyclopentane":0.003227383,"ethylcyclopentane":0.001043551,
  //   "trans-1,2-dimethylcyclopentane":0.005192028,"1,trans-3-dimethylcyclopentane":0.00272093,"methylcyclohexane":0.021194062,
  //   "2,2-dimethylhexane":0.001598646,"2,3-dimethylhexane":0.000982668,"2,4-dimethylhexane":0.001178473,
  //   "2,5-dimethylhexane":0.001017453,"3,3-dimethylhexane":0.000462069,"2,3,4-trimethylpentane":0.00037267,
  //   "2-methylheptane":0.002742212,"3-methylheptane":0.003059748,"4-methylheptane":0.001287089,
  //   "n-octane":0.002260322,"m-Xylene":0.000169456,"o-Xylene":0.000169456,
  //   "p-Xylene":0.000169456,"ethylbenzene":0.000358791,"1,1-dimethylcyclohexane":0.000497815,
  //   "trans-1,2-Dimethylcyclohexane":0.001342973,"ethylcyclohexane":0.002137186,"1,2,4-trimethylcyclopentane":0.001293038,
  //   "cis-1,4-Dimethylcyclohexane":0.003236611,"1,1,3-trimethylcyclopentane":0.001287866,
  //   "n-nonane":0.003425659,"nC10":0.003344341}  

    //  comp:{"nitrogen":0.966,"CO2":1.389,"methane":88.11601465,
    // "ethane":5.16622091,"propane":2.280242805,"i-butane":0.342335762,
    // "n-butane":0.686807037,"i-pentane":0.259767125,"n-pentane":0.315468492,
    // "2,2-dimethylbutane":0.013034881,"2,3-dimethylbutane":0.018855031,"2-Methylpentane":0.086488726,
    // "3-methylpentane":0.047486164,"n-hexane":0.087934318,"benzene":0.01691966,
    // "methylcyclopentane":0.003785311,"cyclohexane":0.038461154,"2,2-dimethylpentane":0.048048174,
    // "2,4-dimethylpentane":0.001122611,"2,3-dimethylpentane":0.001434354,"2-methylhexane":0.015638008,
    // "3-methylhexane":0.010269318,"n-heptane":0.016363174,"toluene":0.006620907,
    // "11-DM-cy-C5":0.002556116,"cis-1,3-Dimethylcyclopentane":0.004138806,"ethylcyclopentane":0.001338253,
    // "trans-1,2-dimethylcyclopentane":0.006658272,"1,trans-3-dimethylcyclopentane":0.003489329,"methylcyclohexane":0.027179329,
    // "2,2-dimethylhexane":0.001179769,"2,3-dimethylhexane":0.00072519,"2,4-dimethylhexane":0.000869689,
    // "2,5-dimethylhexane":0.00075086,"3,3-dimethylhexane":0.000340998,"2,3,4-trimethylpentane":0.000275023,
    // "2-methylheptane":0.002023658,"3-methylheptane":0.002258033,"4-methylheptane":0.000949846,
    // "n-octane":0.001668073,"m-Xylene":0.000125055,"o-Xylene":0.000125055,
    // "p-Xylene":0.000125055,"ethylbenzene":0.000264781,"1,1-dimethylcyclohexane":0.000367377,
    // "trans-1,2-Dimethylcyclohexane":0.000931087,"ethylcyclohexane":0.001577201,"1,2,4-trimethylcyclopentane":0.000954236,
    // "cis-1,4-Dimethylcyclohexane":0.002388554,"1,1,3-trimethylcyclopentane":0.000950419,
    // "n-nonane":0.000674,"nC10":0.000658}  

// comp:{
// "nitrogen":0.309817557,
// "CO2":0.40659492,
// "methane":87.53563,
// "ethane":6.158178293,
// "propane":2.863290432,
// "i-butane":0.557126077,
// "n-butane":1.008155375,
// "i-pentane":0.368454938,
// "n-pentane":0.368601849,
// "2,2-dimethylbutane":0.014201429,
// "2,3-dimethylbutane":0.020542449,
// "2-Methylpentane":0.094248976,
// "3-methylpentane":0.051694996,
// "n-hexane":0.095803941,
// "benzene":0.018512651,
// "methylcyclopentane":0.004124075,
// "cyclohexane":0.04190321,
// "2,2-dimethylpentane":0.026105524,
// "2,4-dimethylpentane":0.000604393,
// "2,3-dimethylpentane":0.000779415,
// "2-methylhexane":0.008530157,
// "3-methylhexane":0.005580255,
// "n-heptane":0.008891602,
// "toluene":0.003597741,
// "11-DM-cy-C5":0.00138897,
// "cis-1,3-Dimethylcyclopentane":0.00224899,
// "ethylcyclopentane":0.000727195,
// "trans-1,2-dimethylcyclopentane":0.003618046,
// "1,trans-3-dimethylcyclopentane":0.00189607,
// "methylcyclohexane":0.014769004,
// "2,2-dimethylhexane":0.000218442,
// "2,3-dimethylhexane":0.000134274,
// "2,4-dimethylhexane":0.000161029,
// "2,5-dimethylhexane":0.000139027,
// "3,3-dimethylhexane":0.000063138,
// "2,3,4-trimethylpentane":0.000059223,
// "2-methylheptane":0.000374701,
// "3-methylheptane":0.00041809,
// "4-methylheptane":0.00017587,
// "n-octane":0.000308855,
// "m-Xylene":0.000231548,
// "o-Xylene":0.000231548,
// "p-Xylene":0.000231548,
// "ethylbenzene":0.000094302,
// "1,1-dimethylcyclohexane":0.000068224,
// "trans-1,2-Dimethylcyclohexane":0.000183507,
// "ethylcyclohexane":0.000292029,
// "1,2,4-trimethylcyclopentane":0.000176683,
// "cis-1,4-Dimethylcyclohexane":0.000442257,
// "1,1,3-trimethylcyclopentane":0.000175977,
// "n-nonane":0.000425071,
// "nC10":0.000491481
// }

// comp:{
// "nitrogen":0.185858859,
// "CO2":0.717704431,
// "methane":95.11331,
// "ethane":2.803499549,
// "propane":0.582638247,
// "i-butane":0.134714921,
// "n-butane":0.19330293,
// "i-pentane":0.061779232,
// "n-pentane":0.060336092,
// "2,2-dimethylbutane":0.002939648,
// "2,3-dimethylbutane":0.004339009,
// "2-Methylpentane":0.019903195,
// "3-methylpentane":0.010919009,
// "n-hexane":0.020235861,
// "benzene":0.003910272,
// "methylcyclopentane":0.000871094,
// "cyclohexane":0.008850863,
// "2,2-dimethylpentane":0.016714845,
// "2,4-dimethylpentane":0.000368981,
// "2,3-dimethylpentane":0.000499044,
// "2-methylhexane":0.005461689,
// "3-methylhexane":0.003572926,
// "n-heptane":0.005693115,
// "toluene":0.002303562,
// "11-DM-cy-C5":0.00088933,
// "cis-1,3-Dimethylcyclopentane":0.001439983,
// "ethylcyclopentane":0.000465608,
// "trans-1,2-dimethylcyclopentane":0.002316562,
// "1,trans-3-dimethylcyclopentane":0.001214016,
// "methylcyclohexane":0.009456298,
// "2,2-dimethylhexane":0.000632684,
// "2,3-dimethylhexane":0.000388903,
// "2,4-dimethylhexane":0.000466395,
// "2,5-dimethylhexane":0.000402669,
// "3,3-dimethylhexane":0.000182869,
// "2,3,4-trimethylpentane":0.000147489,
// "2-methylheptane":0.001085264,
// "3-methylheptane":0.001210932,
// "4-methylheptane":0.000509381,
// "n-octane":0.00089455,
// "m-Xylene":6.70643E-05,
// "o-Xylene":6.70643E-05,
// "p-Xylene":6.70643E-05,
// "ethylbenzene":0.00014996,
// "1,1-dimethylcyclohexane":0.000197016,
// "trans-1,2-Dimethylcyclohexane":0.000531498,
// "ethylcyclohexane":0.000845818,
// "1,2,4-trimethylcyclopentane":0.000511736,
// "cis-1,4-Dimethylcyclohexane":0.001280928,
// "1,1,3-trimethylcyclopentane":0.000509689,
// "n-nonane":0.007271985,
// "nC10":0.007047815
// }

// comp:{
// "nitrogen":0.338720383,
// "CO2":0.274192512,
// "methane":85.5269,
// "ethane":7.376617049,
// "propane":3.500840725,
// "i-butane":0.637006063,
// "n-butane":1.079015637,
// "i-pentane":0.364550614,
// "n-pentane":0.367943551,
// "2,2-dimethylbutane":0.013215741,
// "2,3-dimethylbutane":0.019116645,
// "2-Methylpentane":0.087688762,
// "3-methylpentane":0.048106966,
// "n-hexane":0.089154411,
// "benzene":0.01722773,
// "methylcyclopentane":0.003837832,
// "cyclohexane":0.038994805,
// "2,2-dimethylpentane":0.056183903,
// "2,4-dimethylpentane":0.001300765,
// "2,3-dimethylpentane":0.001677445,
// "2-methylhexane":0.018358471,
// "3-methylhexane":0.012009739,
// "n-heptane":0.019136368,
// "toluene":0.007743003,
// "11-DM-cy-C5":0.002989321,
// "cis-1,3-Dimethylcyclopentane":0.004840242,
// "ethylcyclopentane":0.001565057,
// "trans-1,2-dimethylcyclopentane":0.007786702,
// "1,trans-3-dimethylcyclopentane":0.004080692,
// "methylcyclohexane":0.031785621,
// "2,2-dimethylhexane":0.001540569,
// "2,3-dimethylhexane":0.000946969,
// "2,4-dimethylhexane":0.00113566,
// "2,5-dimethylhexane":0.00098049,
// "3,3-dimethylhexane":0.000445283,
// "2,3,4-trimethylpentane":0.000359131,
// "2-methylheptane":0.002642591,
// "3-methylheptane":0.00294859,
// "4-methylheptane":0.001240331,
// "n-octane":0.002178207,
// "m-Xylene":0.0001633,
// "o-Xylene":0.0001633,
// "p-Xylene":0.0001633,
// "ethylbenzene":0.000345757,
// "1,1-dimethylcyclohexane":0.00047973,
// "trans-1,2-Dimethylcyclohexane":0.001294185,
// "ethylcyclohexane":0.002059545,
// "1,2,4-trimethylcyclopentane":0.001246064,
// "cis-1,4-Dimethylcyclohexane":0.003119028,
// "1,1,3-trimethylcyclopentane":0.001241079,
// "n-nonane":0.011496452,
// "nC10":0.011223548
// }

};

const LOGO = "/logo.jpeg";

const K = {bg:"#0f111a",s:"#1a1d2e",sl:"#252840",bd:"#2d3050",r:"#e63946",a:"#ff6b6b",t:"#e8eaf0",td:"#8b8fad",w:"#fff",b:"#4895ef",g:"#2ec4b6",y:"#f4a261"};

function round2(v) { return Math.round(v * 10000) / 10000; }

function transformApiResponse(res) {
  const env = res.envelope;
  const tp = res.dewPoints.trendPoints.map(p => ({
    n: p.number, p: p.pressure, tk: p.dewTemp_K, tc: p.dewTemp_C
  }));
  return {
    dewT: env.dewT, dewP: env.dewP,
    bubT: env.bubT, bubP: env.bubP,
    cb: { T: env.cricondenbar.T_K, P: env.cricondenbar.P_bar, Tc: env.cricondenbar.T_C },
    ct: { T: env.cricondentherm.T_K, P: env.cricondentherm.P_bar, Tc: env.cricondentherm.T_C },
    tp,
    comp: res.components
  };
}

function SvgIcon({d, size=16}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d}/>
    </svg>
  );
}

const ICONS = {
  menu:"M3 12h18M3 6h18M3 18h18",
  x:"M18 6L6 18M6 6l12 12",
  chart:"M18 20V10M12 20V4M6 20v-6",
  table:"M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18",
  flask:"M10 2v7.527a2 2 0 01-.632 1.455l-5.027 4.625A2 2 0 005 18.082V19a2 2 0 002 2h10a2 2 0 002-2v-.918a2 2 0 00-.659-1.475L13.632 11A2 2 0 0113 9.5V2",
  zap:"M13 2L3 14h9l-1 8 10-12h-9l1-8",
  chev:"M6 9l6 6 6-6",
  info:"M12 2a10 10 0 100 20 10 10 0 000-20zM12 16v-4M12 8h.01",
};

function InfoTip({text}) {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({x:0,y:0});
  const handleEnter = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({x: rect.left + rect.width/2, y: rect.top});
    setShow(true);
  };
  return (
    <span style={{display:"inline-block",marginLeft:6,cursor:"help"}}
      onMouseEnter={handleEnter} onMouseLeave={() => setShow(false)}>
      <SvgIcon d={ICONS.info} size={13}/>
      {show && (
        <div style={{position:"fixed",top:pos.y - 10,left:pos.x,transform:"translate(-50%,-100%)",
          background:K.bg,color:K.t,padding:"8px 12px",borderRadius:8,fontSize:11,width:260,
          zIndex:9999,boxShadow:"0 4px 20px rgba(0,0,0,.6)",border:`1px solid ${K.bd}`,lineHeight:1.5,
          pointerEvents:"none"}}>
          {text}
        </div>
      )}
    </span>
  );
}

function Section({title, icon, children, defaultOpen=true, badge}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{background:K.s,borderRadius:10,marginBottom:14,border:`1px solid ${K.bd}`,overflow:"hidden"}}>
      <button onClick={() => setOpen(!open)} style={{width:"100%",display:"flex",alignItems:"center",
        justifyContent:"space-between",padding:"12px 16px",background:"transparent",border:"none",
        color:K.t,cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"inherit"}}>
        <span style={{display:"flex",alignItems:"center",gap:8}}>
          {icon && <SvgIcon d={icon} size={15}/>}
          {title}
          {badge && <span style={{background:K.r,color:"#fff",fontSize:9,padding:"2px 7px",borderRadius:12}}>{badge}</span>}
        </span>
        <span style={{transform:open?"rotate(0)":"rotate(-90deg)",transition:"transform .2s"}}>
          <SvgIcon d={ICONS.chev} size={14}/>
        </span>
      </button>
      {open && <div style={{padding:"0 16px 16px"}}>{children}</div>}
    </div>
  );
}

function ChartTooltip({active, payload}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div style={{background:K.bg,border:`1px solid ${K.bd}`,borderRadius:6,
      padding:"8px 12px",color:K.t,fontSize:11,boxShadow:"0 4px 16px rgba(0,0,0,.5)"}}>
      {payload.map((p,i) => (
        <div key={i} style={{display:"flex",alignItems:"center",gap:5,marginBottom:1}}>
          <span style={{width:7,height:7,borderRadius:"50%",background:p.color,display:"inline-block"}}/>
          <span>{p.name}: {typeof p.value === "number" ? p.value.toFixed(2) : p.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [sidebar, setSidebar] = useState(true);
  const [tab, setTab] = useState("envelope");
  const [opPt, setOpPt] = useState({T: 265, P: 40});
  const [D, setD] = useState(FALLBACK);
  const [source, setSource] = useState("precomputed");
  const [loading, setLoading] = useState(true);
  const [editComp, setEditComp] = useState({...FALLBACK.comp});

  const updateComp = (key, val) => {
    setEditComp(prev => ({...prev, [key]: parseFloat(val) || 0}));
  };

  const fetchWithComp = useCallback(async (components) => {
    setLoading(true);
    try {
      const res = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ components })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.success) {
        setD(transformApiResponse(data));
        setSource("live");
      } else {
        throw new Error(data.error);
      }
    } catch {
      setSource("error");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLive = useCallback(async () => {
    await fetchWithComp(editComp);
  }, [fetchWithComp, editComp]);

  const resetComp = () => {
    setEditComp({...FALLBACK.comp});
  };

  useEffect(() => { fetchWithComp(editComp); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const dewCurve = D.dewT.map((t,i) => ({T:t-273.15, P:D.dewP[i]}));
  const bubCurve = D.bubT.map((t,i) => ({T:t-273.15, P:D.bubP[i]}));
  const trendScatter = D.tp.map(p => ({T:p.tk-273.15, P:p.p}));
  const getPhase = () => {
    const {T, P} = opPt;
    const dIdx = D.dewP.reduce((best, p, i) => Math.abs(p - P) < Math.abs(D.dewP[best] - P) ? i : best, 0);
    const dewTatP = D.dewT[dIdx];
    if (T > dewTatP + 2) return {text: "Single Phase (Gas) ✓", color: K.g};
    if (T < dewTatP - 15) return {text: "Liquid / Two-Phase", color: K.y};
    return {text: "Near Dew Point ⚠️", color: K.a};
  };

  // ── Variations state ──
  const componentKeys = Object.keys(editComp);
  const [varyComponent, setVaryComponent] = useState("methane");
  const [variations, setVariations] = useState(null);
  const [vLoading, setVLoading] = useState(false);
  const [vError, setVError] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState(null);

  const VARY_COLORS = ["#e63946","#4895ef","#2ec4b6","#f4a261","#ff6b6b","#a78bfa","#fb923c"];

  const fetchVariations = useCallback(async (comp) => {
    setVLoading(true);
    setVError(null);
    setSelectedVariation(null);
    const baseVal = editComp[comp] || 0;
    const step = Math.max(baseVal * 0.01, 0.005);
    const values = [
      round2(baseVal - 2*step), round2(baseVal - step),
      round2(baseVal),
      round2(baseVal + step), round2(baseVal + 2*step)
    ];
    try {
      const res = await fetch("/api/variations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ component: comp, values, baseComponents: editComp })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const data = await res.json();
      if (data.success) {
        setVariations(data.variations);
      } else {
        throw new Error(data.error || "Backend returned failure");
      }
    } catch (e) {
      setVError(e.message);
    } finally {
      setVLoading(false);
    }
  }, [editComp]);

  const tabs = [
    {id:"envelope", label:"PT Envelope", icon:ICONS.chart},
    {id:"variations", label:"Variations", icon:ICONS.zap},
    {id:"trend", label:"Dew Trend", icon:ICONS.table},
    {id:"validate", label:"Validate", icon:ICONS.flask},
    {id:"table", label:"Dew Points", icon:ICONS.table},
  ];

  const phase = getPhase();

  return (
    <div style={{display:"flex",height:"100vh",background:K.bg,color:K.t,
      fontFamily:"'Segoe UI',system-ui,sans-serif",overflow:"hidden"}}>

      {/* SIDEBAR */}
      <aside style={{width:sidebar?500:0,minWidth:sidebar?500:0,background:"#141626",
        borderRight:`1px solid ${K.bd}`,transition:"all .3s",overflow:"hidden",
        display:"flex",flexDirection:"column"}}>
        <div style={{padding:"14px 16px",borderBottom:`1px solid ${K.bd}`,display:"flex",
          alignItems:"center",gap:10,flexShrink:0}}>
          <img src={LOGO} alt="" style={{width:34,height:34,borderRadius:6}}/>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:K.w}}>i-Vigilant</div>
            <div style={{fontSize:9,color:K.td}}>PhaseOpt HCDP Analyzer</div>
          </div>
        </div>

        <div style={{flex:1,overflowY:"auto",padding:"10px"}}>
<Section title="Composition (mol%)" icon={ICONS.flask}
            badge={`Σ${Object.values(editComp).reduce((s,v)=>s+v,0).toFixed(2)}%`}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4}}>
              {Object.entries(editComp).map(([k,v]) => (
                <div key={k} style={{display:"flex",alignItems:"center",padding:"2px 6px",
                  background:K.sl,borderRadius:4,fontSize:10,gap:4}}>
                  <span style={{color:K.td,flex:1,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{k}</span>
                  <input type="number" value={v} step="0.01"
                    onChange={e => updateComp(k, e.target.value)}
                    style={{width:75,padding:"2px 4px",background:K.bg,border:`1px solid ${K.bd}`,
                      borderRadius:3,color:K.t,fontSize:10,fontFamily:"monospace",
                      textAlign:"right",outline:"none"}}/>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:6,marginTop:8}}>
              <button onClick={() => fetchWithComp(editComp)} disabled={loading}
                style={{flex:1,padding:"6px",background:K.r,color:"#fff",border:"none",
                  borderRadius:5,fontSize:10,cursor:"pointer",fontFamily:"inherit",
                  opacity:loading?0.6:1}}>
                {loading ? "Calculating..." : "Recalculate"}
              </button>
              <button onClick={resetComp}
                style={{padding:"6px 10px",background:K.sl,color:K.td,border:`1px solid ${K.bd}`,
                  borderRadius:5,fontSize:10,cursor:"pointer",fontFamily:"inherit"}}>
                Reset
              </button>
            </div>
            <div style={{marginTop:6,fontSize:9,color:K.td}}>
              EoS: Peng-Robinson + UNIFAC_UMRPRU | NeqSim 2.5.35
            </div>
          </Section>

          <Section title="Results" icon={ICONS.zap}>
            <div style={{display:"grid",gap:8}}>
              <div style={{padding:"10px 12px",background:K.sl,borderRadius:8,borderLeft:`3px solid ${K.r}`}}>
                <div style={{fontSize:9,color:K.td}}>Cricondenbar Pressure</div>
                <div style={{fontSize:20,fontWeight:700,color:K.a}}>{D.cb.P.toFixed(4)} bara ({D.cb.P.toFixed(4)-1.01325} barg)</div>
                <div style={{fontSize:10,color:K.td}}>at {D.cb.T.toFixed(1)} K ({D.cb.Tc}°C)</div>
              </div>
              <div style={{padding:"10px 12px",background:K.sl,borderRadius:8,borderLeft:`3px solid ${K.b}`}}>
                <div style={{fontSize:9,color:K.td}}>Cricondentherm Temperature</div>
                <div style={{fontSize:20,fontWeight:700,color:K.b}}>{D.ct.Tc} °C</div>
                <div style={{fontSize:10,color:K.td}}>{(D.ct.T-273.15).toFixed(2)}°C at {(D.ct.P-1.01325).toFixed(2)} barg</div>
              </div>
            </div>
          </Section>
        </div>

        <div style={{padding:"10px 14px",borderTop:`1px solid ${K.bd}`,fontSize:9,
          color:K.td,lineHeight:1.5,flexShrink:0}}>
          <div style={{fontWeight:600,color:K.t,fontSize:10}}>i-Vigilant Technologies Limited</div>
          <div>Unit 3-4, Airside Business Park, Dyce Drive</div>
          <div>Kirkhill Ind. Estate, Aberdeen AB21 0GT</div>
          <div style={{marginTop:2}}>+44(0)1224 820030 | info@i-vigilant.com</div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <header style={{padding:"8px 18px",display:"flex",alignItems:"center",
          justifyContent:"space-between",borderBottom:`1px solid ${K.bd}`,
          background:"#141626",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <button onClick={() => setSidebar(!sidebar)}
              style={{background:"transparent",border:"none",color:K.t,cursor:"pointer",padding:4}}>
              <SvgIcon d={sidebar ? ICONS.x : ICONS.menu} size={18}/>
            </button>
            <h1 style={{fontSize:15,fontWeight:700,margin:0}}>
              Hydrocarbon Dew Point Calculator
              <InfoTip text="NeqSim PR EoS + UNIFAC_UMRPRU backend. Results match HCDP.ipynb reference exactly."/>
            </h1>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            {loading && <span style={{fontSize:10,color:K.y}}>⏳ Calculating...</span>}
            {!loading && source === "live" && (
              <span style={{fontSize:10,color:K.g,padding:"3px 10px",
                background:"rgba(46,196,182,.1)",borderRadius:12}}>● Live Backend</span>
            )}
            {!loading && source === "precomputed" && (
              <span style={{fontSize:10,color:K.y,padding:"3px 10px",
                background:"rgba(244,162,97,.1)",borderRadius:12}}>● Precomputed Data</span>
            )}
            <button onClick={fetchLive} disabled={loading}
              style={{fontSize:10,color:K.b,background:"rgba(72,149,239,.1)",border:"none",
                padding:"3px 10px",borderRadius:12,cursor:"pointer",fontFamily:"inherit"}}>
              ↻ Refresh
            </button>
          </div>
        </header>

        {/* TABS */}
        <div style={{display:"flex",padding:"0 18px",borderBottom:`1px solid ${K.bd}`,
          background:"#141626",flexShrink:0,overflowX:"auto"}}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{padding:"10px 14px",background:"transparent",border:"none",
                borderBottom: tab === t.id ? `2px solid ${K.r}` : "2px solid transparent",
                color: tab === t.id ? K.w : K.td,cursor:"pointer",fontSize:12,
                fontWeight: tab === t.id ? 600 : 400,display:"flex",alignItems:"center",
                gap:5,fontFamily:"inherit",transition:"all .2s",whiteSpace:"nowrap"}}>
              <SvgIcon d={t.icon} size={13}/>{t.label}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}
        <div style={{flex:1,overflow:"auto",padding:18}}>

          {/* ── TAB 1: PT Envelope ── */}
          {tab === "envelope" && (
            <div>
              <h2 style={{fontSize:15,fontWeight:700,margin:"0 0 10px"}}>
                PT Phase Envelope
                <InfoTip text="Matches HCDP.ipynb Cell 13. Simplified PhaseOpt with PR EoS. X: Temperature [K], Y: Pressure [bar]."/>
              </h2>
              <div style={{background:K.s,borderRadius:10,padding:18,border:`1px solid ${K.bd}`}}>
                <ResponsiveContainer width="100%" height={440}>
                  <ComposedChart margin={{top:20,right:30,bottom:60,left:30}}>
                    <CartesianGrid strokeDasharray="3 3" stroke={K.bd}/>
                    <XAxis type="number" dataKey="T" domain={["auto","auto"]}
                      stroke={K.td} tick={{fill:K.td,fontSize:11}} tickCount={9}
                      label={{value:"Temperature [C]",position:"insideBottom",offset:-5,fill:K.td,fontSize:12}}/>
                    <YAxis type="number" dataKey="P" domain={[0,85]}
                      stroke={K.td} tick={{fill:K.td,fontSize:11}}
                      label={{value:"Pressure [bar]",angle:-90,position:"insideLeft",offset:10,fill:K.td,fontSize:12}}/>
                    <Tooltip wrapperStyle={{zIndex:1000}} content={<ChartTooltip/>}/>
                    <Legend wrapperStyle={{fontSize:12,paddingTop:16}}/>
                    <Line data={dewCurve} type="monotone" dataKey="P" name="Dew Point Curve" stroke={K.b} strokeWidth={2.5} dot={false}/>
                    <Line data={bubCurve} type="monotone" dataKey="P" name="Bubble Point Curve" stroke={K.y} strokeWidth={2.5} dot={false}/>
                    <ReferenceDot x={D.cb.Tc} y={D.cb.P} r={6} fill={K.a} stroke="#fff" strokeWidth={2}/>
                    <ReferenceDot x={D.ct.Tc} y={D.ct.P} r={6} fill={K.g} stroke="#fff" strokeWidth={2}/>
                  </ComposedChart>
                </ResponsiveContainer>
                <div style={{display:"flex",gap:20,justifyContent:"center",marginTop:8,fontSize:11,color:K.td}}>
                  <span>
                    <span style={{display:"inline-block",width:8,height:8,borderRadius:"50%",background:K.a,marginRight:4}}/>
                    Cricondenbar ({D.cb.P.toFixed(4)} bar)
                  </span>
                  <span>
                    <span style={{display:"inline-block",width:8,height:8,borderRadius:"50%",background:K.g,marginRight:4}}/>
                    {/* Cricondentherm ({round(D.ct.T-273.15,2)} C) */}
                    Cricondentherm({(D.ct.T-273.15).toFixed(2)} C)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: Composition Variations ── */}
          {tab === "variations" && (
            <div>
              <h2 style={{fontSize:15,fontWeight:700,margin:"0 0 10px"}}>
                Phase Envelope — Composition Variations
                <InfoTip text="Vary a single component to compare how the phase envelope, cricondenbar, dew and bubble temperatures shift across different mol% values."/>
              </h2>

              <div style={{display:"flex",gap:12,alignItems:"center",marginBottom:16,flexWrap:"wrap"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <label style={{fontSize:11,color:K.td}}>Vary Component:</label>
                  <select value={varyComponent} onChange={e => setVaryComponent(e.target.value)}
                    style={{padding:"6px 10px",background:K.sl,border:`1px solid ${K.bd}`,
                      borderRadius:6,color:K.t,fontSize:12,fontFamily:"inherit",outline:"none"}}>
                    {componentKeys.map(k => (
                      <option key={k} value={k}>{k} ({editComp[k]} mol%)</option>
                    ))}
                  </select>
                </div>
                <button onClick={() => fetchVariations(varyComponent)} disabled={vLoading}
                  style={{padding:"6px 16px",background:K.r,color:"#fff",border:"none",
                    borderRadius:6,fontSize:12,cursor:"pointer",fontFamily:"inherit",
                    opacity:vLoading?0.6:1}}>
                  {vLoading ? "Calculating..." : "Calculate Variations"}
                </button>
              </div>

              {vError && (
                <div style={{background:K.s,borderRadius:10,padding:20,border:`1px solid ${K.r}`,
                  color:K.a,fontSize:12,marginBottom:12}}>
                  <b>Error:</b> {vError}
                  <div style={{marginTop:6,fontSize:11,color:K.td}}>
                    Make sure the backend is running: <code style={{background:K.sl,padding:"1px 6px",borderRadius:3}}>python backend.py</code>
                  </div>
                </div>
              )}

              {!variations && !vLoading && !vError && (
                <div style={{background:K.s,borderRadius:10,padding:40,border:`1px solid ${K.bd}`,
                  textAlign:"center",color:K.td,fontSize:13}}>
                  Select a component and click <b>Calculate Variations</b> to compare
                  how changing its mol% affects the phase envelope and dew/bubble points.
                </div>
              )}

              {vLoading && (
                <div style={{background:K.s,borderRadius:10,padding:40,border:`1px solid ${K.bd}`,
                  textAlign:"center",color:K.y,fontSize:13}}>
                  Calculating phase envelopes for 5 variations... This may take 15-30 seconds.
                </div>
              )}

              {variations && !vLoading && (() => {
                const validVars = variations.filter(v => !v.error);
                return (
                <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:16}}>
                  {/* Chart: overlaid phase envelopes */}
                  <div style={{background:K.s,borderRadius:10,padding:18,border:`1px solid ${K.bd}`,position:"relative"}}>
                    <ResponsiveContainer width="100%" height={480}>
                      <ComposedChart margin={{top:20,right:30,bottom:60,left:30}}>
                        <CartesianGrid strokeDasharray="3 3" stroke={K.bd}/>
                        <XAxis type="number" dataKey="T" domain={["auto","auto"]}
                          stroke={K.td} tick={{fill:K.td,fontSize:11}} tickCount={9}
                          label={{value:"Temperature [K]",position:"insideBottom",offset:-5,fill:K.td,fontSize:12}}/>
                        <YAxis type="number" dataKey="P" domain={[0,"auto"]}
                          stroke={K.td} tick={{fill:K.td,fontSize:11}}
                          label={{value:"Pressure [bar]",angle:-90,position:"insideLeft",offset:10,fill:K.td,fontSize:12}}/>
                        <Tooltip
                          wrapperStyle={{zIndex:1000}}
                          content={({active, payload}) => {
                            if (!active || !payload || !payload.length) return null;
                            const p = payload[0];
                            // Find which variation this point belongs to
                            const vIdx = validVars.findIndex(v =>
                              `${v.component}=${v.value}%` === p.name
                            );
                            const v = vIdx >= 0 ? validVars[vIdx] : null;
                            const color = VARY_COLORS[(vIdx >= 0 ? vIdx : 0) % VARY_COLORS.length];
                            return (
                              <div style={{background:K.bg,border:`1px solid ${K.bd}`,borderRadius:6,
                                padding:"10px 14px",color:K.t,fontSize:11,boxShadow:"0 4px 16px rgba(0,0,0,.5)",maxWidth:280}}>
                                <div style={{fontWeight:700,color,marginBottom:4}}>{p.name}</div>
                                <div>T: {p.payload.T?.toFixed(2)} °C ({(p.payload.T+273.15)?.toFixed(2)}°K)</div>
                                <div>P: {p.payload.P?.toFixed(2)} bar</div>
                                {v && (
                                  <>
                                    <div style={{marginTop:4,borderTop:`1px solid ${K.bd}`,paddingTop:4}}>
                                      <div style={{color:K.g}}>Dew T @30bar: {v.dewTemp_C_at30bar}°C</div>
                                      <div style={{color:K.y}}>Bubble T @30bar: {v.bubTemp_C_at30bar != null ? `${v.bubTemp_C_at30bar}°C` : "N/A"}</div>
                                      <div style={{color:K.a}}>Cricondenbar: {v.envelope.cricondenbar.P_bar.toFixed(1)} bar</div>
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          }}
                        />
                        <Legend wrapperStyle={{fontSize:11,paddingTop:16}}/>
                        {validVars.map((v, idx) => {
                          const color = VARY_COLORS[idx % VARY_COLORS.length];
                          const dewData = v.envelope.dewT.map((t,i) => ({T:t, P:v.envelope.dewP[i]}));
                          const isSelected = selectedVariation === idx;
                          return (
                            <Line key={`dew-${idx}`} data={dewData} type="monotone" dataKey="P"
                              name={`${v.component}=${v.value}%`}
                              stroke={color} strokeWidth={isSelected ? 3.5 : 1.8}
                              strokeOpacity={selectedVariation !== null && !isSelected ? 0.3 : 1}
                              dot={false} activeDot={{r:5,strokeWidth:2,stroke:"#fff"}}/>
                          );
                        })}
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Right panel: datapoint cards */}
                  <div style={{display:"flex",flexDirection:"column",gap:8,overflowY:"auto",maxHeight:520}}>
                    <div style={{fontSize:12,fontWeight:600,color:K.t,marginBottom:4}}>
                      Datapoints ({variations.filter(v => !v.error).length} variations)
                    </div>
                    {variations.filter(v => !v.error).map((v, idx) => {
                      const color = VARY_COLORS[idx % VARY_COLORS.length];
                      const isSelected = selectedVariation === idx;
                      return (
                        <div key={idx} onClick={() => setSelectedVariation(isSelected ? null : idx)}
                          style={{background: isSelected ? K.sl : K.s, borderRadius:8,
                            padding:"10px 12px", border:`1px solid ${isSelected ? color : K.bd}`,
                            cursor:"pointer", transition:"all .2s",
                            borderLeft:`4px solid ${color}`}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                            <span style={{fontSize:12,fontWeight:700,color}}>
                              {v.component} = {v.value} mol%
                            </span>
                            <span style={{fontSize:9,color:K.td}}>
                              Total: {Object.values(v.composition).reduce((s,x)=>s+x,0).toFixed(2)}%
                            </span>
                          </div>
                          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginTop:8}}>
                            <div style={{background:K.bg,borderRadius:6,padding:"6px 8px"}}>
                              <div style={{fontSize:9,color:K.td}}>Cricondenbar</div>
                              <div style={{fontSize:13,fontWeight:700,color:K.a}}>
                                {v.envelope.cricondenbar.P_bar.toFixed(1)} bar
                              </div>
                              <div style={{fontSize:9,color:K.td}}>
                                at {v.envelope.cricondenbar.T_C}°C
                              </div>
                            </div>
                            <div style={{background:K.bg,borderRadius:6,padding:"6px 8px"}}>
                              <div style={{fontSize:9,color:K.td}}>Cricondentherm</div>
                              <div style={{fontSize:13,fontWeight:700,color:K.b}}>
                                {v.envelope.cricondentherm.T_C}°C
                              </div>
                              <div style={{fontSize:9,color:K.td}}>
                                at {v.envelope.cricondentherm.P_bar.toFixed(1)} bar
                              </div>
                            </div>
                          </div>
                          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginTop:6}}>
                            <div style={{background:K.bg,borderRadius:6,padding:"6px 8px"}}>
                              <div style={{fontSize:9,color:K.td}}>Dew T @30bar</div>
                              <div style={{fontSize:12,fontWeight:600,color:K.g}}>
                                {v.dewTemp_C_at30bar}°C
                              </div>
                            </div>
                            <div style={{background:K.bg,borderRadius:6,padding:"6px 8px"}}>
                              <div style={{fontSize:9,color:K.td}}>Bubble T @30bar</div>
                              <div style={{fontSize:12,fontWeight:600,color:K.y}}>
                                {v.bubTemp_C_at30bar != null ? `${v.bubTemp_C_at30bar}°C` : "N/A"}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Cricondenbar comparison bars */}
                    <div style={{background:K.s,borderRadius:8,padding:12,border:`1px solid ${K.bd}`,marginTop:4}}>
                      <div style={{fontSize:11,fontWeight:600,marginBottom:8}}>Cricondenbar Comparison</div>
                      {variations.filter(v => !v.error).map((v, idx) => {
                        const color = VARY_COLORS[idx % VARY_COLORS.length];
                        const maxCb = Math.max(...variations.filter(x=>!x.error).map(x=>x.envelope.cricondenbar.P_bar));
                        const pct = (v.envelope.cricondenbar.P_bar / maxCb) * 100;
                        return (
                          <div key={idx} style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                            <span style={{fontSize:9,color:K.td,width:50,textAlign:"right",flexShrink:0}}>
                              {v.value}%
                            </span>
                            <div style={{flex:1,background:K.bg,borderRadius:3,height:14,overflow:"hidden"}}>
                              <div style={{width:`${pct}%`,background:color,height:"100%",borderRadius:3,
                                transition:"width .3s"}}/>
                            </div>
                            <span style={{fontSize:9,color,fontWeight:600,width:45,flexShrink:0}}>
                              {v.envelope.cricondenbar.P_bar.toFixed(1)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                );
              })()}
            </div>
          )}

          {/* ── TAB 3: Dew Trend (dual axis) ── */}
          {tab === "trend" && (
            <div>
              <h2 style={{fontSize:15,fontWeight:700,margin:"0 0 10px"}}>
                Validated Dew Point and Pressure Trend
                <InfoTip text="Matches HCDP.ipynb Cell 14. Red: Dew Point [K]. Blue dashed: Pressure [bara]."/>
              </h2>
              <div style={{background:K.s,borderRadius:10,padding:18,border:`1px solid ${K.bd}`}}>
                <ResponsiveContainer width="100%" height={420}>
                  <ComposedChart data={D.tp} margin={{top:30,right:60,bottom:60,left:30}}>
                    <CartesianGrid strokeDasharray="3 3" stroke={K.bd}/>
                    <XAxis dataKey="n" stroke={K.td} tick={{fill:K.td,fontSize:11}} tickCount={10}
                      label={{value:"Data Point Number",position:"insideBottom",offset:-5,fill:K.td,fontSize:12}}/>
                    <YAxis yAxisId="left" domain={[248,264]} stroke={K.a} tick={{fill:K.a,fontSize:11}}
                      label={{value:"Dew Point [K]",angle:-90,position:"insideLeft",fill:K.a,fontSize:12}}/>
                    <YAxis yAxisId="right" orientation="right" domain={[0,75]} stroke={K.b} tick={{fill:K.b,fontSize:11}}
                      label={{value:"Pressure [bara]",angle:90,position:"insideRight",fill:K.b,fontSize:12}}/>
                    <Tooltip wrapperStyle={{zIndex:1000}} content={<ChartTooltip/>}/>
                    <Legend wrapperStyle={{fontSize:11,paddingTop:16}}/>
                    <Line yAxisId="left" type="monotone" dataKey="tk" name="Dew Point [K]"
                      stroke={K.a} strokeWidth={2.5} dot={{fill:K.a,r:4}}/>
                    <Line yAxisId="right" type="monotone" dataKey="p" name="Pressure [bara]"
                      stroke={K.b} strokeWidth={2} strokeDasharray="8 4" dot={{fill:K.b,r:3}}/>
                  </ComposedChart>
                </ResponsiveContainer>
                <div style={{display:"flex",flexWrap:"wrap",gap:10,justifyContent:"center",marginTop:8,fontSize:10}}>
                  {D.tp.map(p => (
                    <span key={p.n}>
                      <span style={{color:K.a}}>{p.tk}K</span>
                      {" "}
                      <span style={{color:K.td}}>@</span>
                      {" "}
                      <span style={{color:K.b}}>{p.p}b</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 3: Validate on Envelope ── */}
          {tab === "validate" && (
            <div>
              <h2 style={{fontSize:15,fontWeight:700,margin:"0 0 10px"}}>
                Corrected Comparison: Trend Points vs. PT Phase Envelope
                <InfoTip text="Matches HCDP.ipynb Cell 15. Red dots = dewt() dew temps overlaid on envelope (240-270K region)."/>
              </h2>
              <div style={{display:"grid",gridTemplateColumns:"1fr 280px",gap:16}}>
                <div style={{background:K.s,borderRadius:10,padding:18,border:`1px solid ${K.bd}`}}>
                  <ResponsiveContainer width="100%" height={440}>
                    <ComposedChart margin={{top:20,right:20,bottom:60,left:30}}>
                      <CartesianGrid strokeDasharray="3 3" stroke={K.bd}/>
                      <XAxis type="number" dataKey="T" domain={[240,270]}
                        stroke={K.td} tick={{fill:K.td,fontSize:11}} tickCount={7}
                        label={{value:"Temperature [K]",position:"insideBottom",offset:-5,fill:K.td,fontSize:12}}/>
                      <YAxis type="number" dataKey="P" domain={[0,82]}
                        stroke={K.td} tick={{fill:K.td,fontSize:11}}
                        label={{value:"Pressure [bar]",angle:-90,position:"insideLeft",offset:10,fill:K.td,fontSize:12}}/>
                      <Tooltip wrapperStyle={{zIndex:1000}} content={<ChartTooltip/>}/>
                      <Legend wrapperStyle={{fontSize:11,paddingTop:16}}/>
                      <Line data={dewCurve} type="monotone" dataKey="P"
                        name="Phase Envelope (Dew Point)" stroke="#999" strokeWidth={2} dot={false}/>
                      <Line data={bubCurve} type="monotone" dataKey="P"
                        name="Phase Envelope (Bubble Point)" stroke="#555" strokeWidth={1.5}
                        strokeDasharray="5 5" dot={false}/>
                      <Line data={trendScatter} type="monotone" dataKey="P"
                        name="Corrected Trend Points" stroke="transparent"
                        dot={{fill:K.a,r:5,stroke:"#fff",strokeWidth:1.5}}/>
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                <div style={{display:"flex",flexDirection:"column",gap:12}}>
                  <div style={{background:K.s,borderRadius:10,padding:14,border:`1px solid ${K.bd}`}}>
                    <h3 style={{fontSize:12,fontWeight:600,margin:"0 0 10px"}}>Operating Point</h3>
                    <div style={{display:"grid",gap:8}}>
                      <div>
                        <label style={{fontSize:10,color:K.td}}>Temperature (K)</label>
                        <input type="number" value={opPt.T}
                          onChange={e => setOpPt(prev => ({...prev, T: parseFloat(e.target.value) || 0}))}
                          style={{width:"100%",padding:"7px",background:K.sl,border:"none",
                            borderRadius:6,color:K.t,fontSize:13,fontFamily:"inherit",outline:"none",marginTop:2}}/>
                      </div>
                      <div>
                        <label style={{fontSize:10,color:K.td}}>Pressure (bar)</label>
                        <input type="number" value={opPt.P}
                          onChange={e => setOpPt(prev => ({...prev, P: parseFloat(e.target.value) || 0}))}
                          style={{width:"100%",padding:"7px",background:K.sl,border:"none",
                            borderRadius:6,color:K.t,fontSize:13,fontFamily:"inherit",outline:"none",marginTop:2}}/>
                      </div>
                    </div>
                    <div style={{marginTop:10,padding:10,borderRadius:6,background:K.sl,
                      borderLeft:`4px solid ${phase.color}`}}>
                      <div style={{fontSize:9,color:K.td}}>Phase Region</div>
                      <div style={{fontSize:13,fontWeight:700,color:phase.color,marginTop:2}}>{phase.text}</div>
                    </div>
                  </div>

                  <div style={{background:K.s,borderRadius:10,padding:14,border:`1px solid ${K.bd}`,flex:1}}>
                    <h3 style={{fontSize:12,fontWeight:600,margin:"0 0 8px"}}>Trend Points</h3>
                    <div style={{fontSize:10,lineHeight:1.8}}>
                      {D.tp.map(p => (
                        <div key={p.n} style={{display:"flex",justifyContent:"space-between",
                          borderBottom:`1px solid ${K.bd}`,padding:"1px 0"}}>
                          <span style={{color:K.a,fontWeight:700}}>{p.n}</span>
                          <span style={{color:K.td}}>{p.tk}K @ {p.p}bar</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 4: Dew Point Table ── */}
          {tab === "table" && (
            <div>
              <h2 style={{fontSize:15,fontWeight:700,margin:"0 0 10px"}}>
                Dew Point Temperature at Given Pressures
                <InfoTip text="NeqSim dewt() with initial guess T=260K. Exact match to HCDP.ipynb."/>
              </h2>
              <div style={{background:K.s,borderRadius:10,overflow:"hidden",border:`1px solid ${K.bd}`,marginBottom:16}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                  <thead>
                    <tr style={{background:K.sl}}>
                      <th style={{padding:"10px 14px",textAlign:"center",fontWeight:600}}>#</th>
                      <th style={{padding:"10px 14px",textAlign:"right",fontWeight:600}}>Pressure (bar)</th>
                      <th style={{padding:"10px 14px",textAlign:"right",fontWeight:600}}>Dew Point (K)</th>
                      <th style={{padding:"10px 14px",textAlign:"right",fontWeight:600}}>Dew Point (°C)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {D.tp.map(d => (
                      <tr key={d.n} style={{borderBottom:`1px solid ${K.bd}`}}>
                        <td style={{padding:"8px 14px",textAlign:"center",color:K.a,fontWeight:700}}>{d.n}</td>
                        <td style={{padding:"8px 14px",textAlign:"right",fontFamily:"monospace"}}>{d.p}</td>
                        <td style={{padding:"8px 14px",textAlign:"right",fontFamily:"monospace",fontWeight:600}}>{d.tk}</td>
                        <td style={{padding:"8px 14px",textAlign:"right",fontFamily:"monospace",color:K.b}}>{d.tc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{background:K.s,borderRadius:10,padding:18,border:`1px solid ${K.bd}`}}>
                <ResponsiveContainer width="100%" height={360}>
                  <LineChart data={D.tp} margin={{top:10,right:20,bottom:50,left:30}}>
                    <CartesianGrid strokeDasharray="3 3" stroke={K.bd}/>
                    <XAxis dataKey="p" stroke={K.td} tick={{fill:K.td,fontSize:11}}
                      label={{value:"Pressure (bar)",position:"insideBottom",offset:-5,fill:K.td,fontSize:12}}/>
                    <YAxis domain={["auto","auto"]} stroke={K.td} tick={{fill:K.td,fontSize:11}}
                      label={{value:"Dew Point (K)",angle:-90,position:"insideLeft",offset:10,fill:K.td,fontSize:12}}/>
                    <Tooltip wrapperStyle={{zIndex:1000}} content={<ChartTooltip/>}/>
                    <Line type="monotone" dataKey="tk" name="Dew Point (K)" stroke={K.a}
                      strokeWidth={2.5} dot={{fill:K.a,r:4}}/>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${K.bd}; border-radius: 3px; }
        * { box-sizing: border-box; }
        input[type="number"]::-webkit-inner-spin-button { opacity: .3; }
        .recharts-wrapper, .recharts-surface { overflow: visible !important; }
        .recharts-tooltip-wrapper { z-index: 1000 !important; pointer-events: none !important; }
      `}</style>
    </div>
  );
}
