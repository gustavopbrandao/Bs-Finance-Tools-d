"use client";

import { useState } from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";


type Tipo = "emprestimo" | "investimento";
type Modo = "parcela" | "valorFinal" | "taxa" | "meses";


export default function Home() {

  const [tipo,setTipo]=useState<Tipo>("emprestimo");
  const [modo,setModo]=useState<Modo>("parcela");

  const [valor,setValor]=useState("");
  const [taxa,setTaxa]=useState("");
  const [meses,setMeses]=useState("");
  const [parcela,setParcela]=useState("");

  const [aporte,setAporte]=useState("");
  const [usarAporte,setUsarAporte]=useState(false);

  const [resultadoPrincipal,setResultadoPrincipal]=useState("");
  const [detalhes,setDetalhes]=useState<string[]>([]);

  const [grafico,setGrafico]=useState<any[]>([]);



  function reset(novoTipo?:Tipo,novoModo?:Modo){

    if(novoTipo) setTipo(novoTipo);
    if(novoModo) setModo(novoModo);

    setValor("");
    setTaxa("");
    setMeses("");
    setParcela("");
    setAporte("");

    setResultadoPrincipal("");
    setDetalhes([]);
    setGrafico([]);

  }



  function calcular(){

    const v=parseFloat(valor);
    const t=parseFloat(taxa)/100;
    const m=parseFloat(meses);
    const p=parseFloat(parcela);
    const a=parseFloat(aporte);



    // =====================
    // INVESTIMENTO
    // =====================

    if(tipo==="investimento"){

      if(!v || !t || !m) return;

      let totalInvestido=v;
      let montante=v;

      const dados=[];

      for(let i=1;i<=m;i++){

        montante*=1+t;

        if(usarAporte && a){

          montante+=a;
          totalInvestido+=a;

        }

        dados.push({

          mes:i,
          valor:Number(montante.toFixed(2)),
          investido:Number(totalInvestido.toFixed(2))

        });

      }

      const lucro=montante-totalInvestido;
      const anual=(Math.pow(1+t,12)-1)*100;

      setResultadoPrincipal(
        "Valor final: R$ "+montante.toFixed(2)
      );

      setDetalhes([

        "Total investido: R$ "+totalInvestido.toFixed(2),

        "Lucro: R$ "+lucro.toFixed(2),

        "Taxa anual: "+anual.toFixed(2)+"%"

      ]);

      setGrafico(dados);

      return;

    }



    // =====================
    // EMPRESTIMO
    // =====================
   
    if(tipo==="emprestimo"){

      const preenchidos =
        [valor, taxa, meses, parcela]
        .filter(v => v !== "").length;
    
      if(preenchidos !== 3){
    
        setResultadoPrincipal(
          "Preencha exatamente 3 campos."
        );
    
        setDetalhes([]);
        return;
    
      }
    
    }
    
    if(modo==="parcela"){

      if(!v || !t || !m) return;

      const parcelaCalc=
        (v*t)/(1-Math.pow(1+t,-m));

      const total=parcelaCalc*m;
      const juros=total-v;
      const anual=(Math.pow(1+t,12)-1)*100;

      setResultadoPrincipal(
        "Parcela: R$ "+parcelaCalc.toFixed(2)
      );

      setDetalhes([

        "Total pago: R$ "+total.toFixed(2),

        "Juros: R$ "+juros.toFixed(2),

        "Taxa anual: "+anual.toFixed(2)+"%"

      ]);

      return;

    }



    if(modo==="valorFinal"){

      if(!p || !t || !m) return;

      const total=p*m;

      const valorFinanciado=
        total/Math.pow(1+t,m);

      const juros=total-valorFinanciado;

      const anual=(Math.pow(1+t,12)-1)*100;

      setResultadoPrincipal(
        "Total pago: R$ "+total.toFixed(2)
      );

      setDetalhes([

        "Valor financiado: R$ "+
        valorFinanciado.toFixed(2),

        "Juros: R$ "+juros.toFixed(2),

        "Taxa anual: "+anual.toFixed(2)+"%"

      ]);

      return;

    }



    if(modo==="taxa"){

      if(!v || !p || !m) return;

      let min=0;
      let max=1;
      let meio=0;

      for(let i=0;i<100;i++){

        meio=(min+max)/2;

        const calc=
          (v*meio)/(1-Math.pow(1+meio,-m));

        if(calc>p)
          max=meio;
        else
          min=meio;

      }

      const total=p*m;
      const juros=total-v;
      const anual=(Math.pow(1+meio,12)-1)*100;

      setResultadoPrincipal(
        "Taxa: "+(meio*100).toFixed(3)+"%"
      );

      setDetalhes([

        "Total pago: R$ "+total.toFixed(2),

        "Juros: R$ "+juros.toFixed(2),

        "Taxa anual: "+anual.toFixed(2)+"%"

      ]);

      return;

    }



    if(modo==="meses"){

      if(!v || !p || !t) return;

      const res=
        -Math.log(1-(v*t)/p)/
        Math.log(1+t);

      const total=p*res;
      const juros=total-v;
      const anual=(Math.pow(1+t,12)-1)*100;

      setResultadoPrincipal(
        "Meses: "+res.toFixed(1)
      );

      setDetalhes([

        "Total pago: R$ "+total.toFixed(2),

        "Juros: R$ "+juros.toFixed(2),

        "Taxa anual: "+anual.toFixed(2)+"%"

      ]);

      return;

    }

  }



  return(

    <main style={container}>


      <Header/>


      {/* TIPO */}

      <div style={tabsContainer}>

        <Tab
          nome="Empréstimo"
          ativo={tipo==="emprestimo"}
          onClick={()=>reset("emprestimo")}
        />

        <Tab
          nome="Investimento"
          ativo={tipo==="investimento"}
          onClick={()=>reset("investimento")}
        />

      </div>



      {/* SUB TABS */}

      {tipo==="emprestimo" && (

        <div style={tabsContainer}>

          <Tab nome="Parcela"
            ativo={modo==="parcela"}
            onClick={()=>reset(undefined,"parcela")}
          />

          <Tab nome="Valor Final"
            ativo={modo==="valorFinal"}
            onClick={()=>reset(undefined,"valorFinal")}
          />

          <Tab nome="Taxa"
            ativo={modo==="taxa"}
            onClick={()=>reset(undefined,"taxa")}
          />

          <Tab nome="Meses"
            ativo={modo==="meses"}
            onClick={()=>reset(undefined,"meses")}
          />

        </div>

      )}



      <div style={card}>


        {/* VALOR */}
<input
  placeholder="Valor financiado"
  value={valor}
  disabled={tipo==="emprestimo" && modo==="valorFinal"}
  onChange={(e)=>setValor(e.target.value)}
  style={{
    ...input,
    opacity: tipo==="emprestimo" && modo==="valorFinal" ? 0.5 : 1
  }}
  type="number"
/>

{/* TAXA */}
<input
  placeholder="Taxa mensal (%)"
  value={taxa}
  disabled={tipo==="emprestimo" && modo==="taxa"}
  onChange={(e)=>setTaxa(e.target.value)}
  style={{
    ...input,
    opacity: tipo==="emprestimo" && modo==="taxa" ? 0.5 : 1
  }}
  type="number"
/>

{/* MESES */}
<input
  placeholder="Meses"
  value={meses}
  disabled={tipo==="emprestimo" && modo==="meses"}
  onChange={(e)=>setMeses(e.target.value)}
  style={{
    ...input,
    opacity: tipo==="emprestimo" && modo==="meses" ? 0.5 : 1
  }}
  type="number"
/>

{/* PARCELA */}
<input
  placeholder="Parcela"
  value={parcela}
  disabled={tipo==="emprestimo" && modo==="parcela"}
  onChange={(e)=>setParcela(e.target.value)}
  style={{
    ...input,
    opacity: tipo==="emprestimo" && modo==="parcela" ? 0.5 : 1
  }}
  type="number"
/>

        



        {/* APORTE */}

        {tipo==="investimento" && (

          <>

            <label>

              <input
                type="checkbox"
                checked={usarAporte}
                onChange={()=>setUsarAporte(!usarAporte)}
              />

              Aporte mensal

            </label>


            {usarAporte && (

              <input
                placeholder="Valor do aporte"
                value={aporte}
                onChange={(e)=>setAporte(e.target.value)}
                style={input}
                type="number"
              />

            )}

          </>

        )}



        <button
          onClick={calcular}
          style={button}
        >

          CALCULAR

        </button>



        {resultadoPrincipal && (

          <div style={resultadoBox}>

            <div style={resultadoPrincipalStyle}>
              {resultadoPrincipal}
            </div>


            {detalhes.map((d,i)=>(
              <div key={i} style={detalhe}>
                {d}
              </div>
            ))}


          </div>

        )}



        {/* GRAFICO */}

        {grafico.length>0 && (

          <LineChart
            width={300}
            height={200}
            data={grafico}
          >

            <CartesianGrid stroke="#333"/>

            <XAxis dataKey="mes"/>

            <YAxis/>

            <Tooltip/>

            <Line
              type="monotone"
              dataKey="valor"
              stroke="#00BFFF"
            />

            <Line
              type="monotone"
              dataKey="investido"
              stroke="#888"
            />

          </LineChart>

        )}


      </div>

    </main>

  );

}




function Header(){

  return(

    <div style={header}>

      <div style={logo}>
        BS
      </div>

      <div>

        <div style={titulo}>
          BS Finance Tools
        </div>

        <div style={subtitulo}>
          BS Soluções Integradas
        </div>

      </div>

    </div>

  );

}



function Tab({nome,ativo,onClick}:any){

  return(

    <button
      onClick={onClick}
      style={{
        ...tab,
        borderBottom:
          ativo
          ?"2px solid #00BFFF"
          :"2px solid transparent",
        color:
          ativo
          ?"#00BFFF"
          :"#777"
      }}
    >
      {nome}
    </button>

  );

}




const container:any={
background:"#0A1F3A",
minHeight:"100vh",
padding:"40px",
color:"#fff"
};

const header:any={
display:"flex",
gap:"15px",
marginBottom:"30px"
};

const logo:any={
fontSize:"32px",
fontWeight:"bold",
background:"linear-gradient(145deg,#E0E0E0,#9E9E9E)",
WebkitBackgroundClip:"text",
WebkitTextFillColor:"transparent"
};

const titulo:any={
color:"#00BFFF",
fontSize:"22px"
};

const subtitulo:any={
fontSize:"12px",
color:"#777"
};

const tabsContainer:any={
display:"flex",
gap:"20px",
marginBottom:"20px"
};

const tab:any={
background:"transparent",
border:"none",
cursor:"pointer",
fontSize:"16px"
};

const card:any={
background:"#08192F",
padding:"20px",
borderRadius:"10px",
width:"320px"
};

const input:any={
width:"100%",
padding:"10px",
marginBottom:"10px",
background:"#0A1F3A",
border:"1px solid #00BFFF",
color:"#fff"
};

const button:any={
width:"100%",
padding:"10px",
background:"#00BFFF",
border:"none",
cursor:"pointer",
fontWeight:"bold"
};

const resultadoBox:any={
marginTop:"15px",
background:"#001F3F",
padding:"10px",
borderRadius:"6px"
};

const resultadoPrincipalStyle:any={
fontSize:"18px",
marginBottom:"8px"
};

const detalhe:any={
fontSize:"14px",
opacity:0.8
};
