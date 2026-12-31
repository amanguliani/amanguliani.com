import {memo} from 'react';

export function Mascot({bot=false}:{bot?:boolean}) {
  return <span aria-hidden className={'mascot '+(bot?'bot':'raccoon')}/>;
}

export function Logo({mini=false}:{mini?:boolean}){
  return <span className={'brand'+(mini?' logo-mini':'')}>
    <svg aria-hidden viewBox="0 0 42 40" fill="none">
      <g stroke="currentColor" strokeWidth="5.3" strokeLinecap="round">
        <path d="M4 18v4M12.5 11v18M21 5v30M29.5 11v18M38 18v4"/>
      </g>
    </svg>
    Wordwave
  </span>
}

function Star({x,y,size=5,color='#152f39'}:{x:number,y:number,size?:number,color?:string}){
  return <path transform={'translate('+x+' '+y+') scale('+size/10+')'} fill={color}
    d="M0-11Q1-1 10 0Q1 1 0 11Q-1 1-10 0Q-1-1 0-11"/>;
}

function Cloud({x,y,s=1}:{x:number,y:number,s?:number}){
  return <path transform={'translate('+x+' '+y+') scale('+s+')'} fill="#fffaf0"
    d="M0 0C0-6 5-10 10-9C10-23 31-28 36-13C43-17 51-11 50-6C53-7 58-4 58 0Z"/>;
}

function Kite(){
  return <>
    <Cloud x={10} y={79} s={.57}/><Cloud x={108} y={53} s={.69}/>
    <path d="M72 99C73 146 142 96 145 136M70 94C64 108 45 114 35 108S40 94 44 100S31 115 18 116" strokeWidth="1.7" strokeLinecap="round" stroke="#183740" fill="none"/>
    <g transform="rotate(-16 77 66)" stroke="#16333e" strokeWidth="2" strokeLinejoin="round">
      <path d="M77 20L117 54L77 112L37 54Z" fill="#fff7e1"/>
      <path d="M77 20L77 54H37Z" fill="#16796f" stroke="none"/>
      <path d="M77 20L117 54H77Z" fill="#ff6441" stroke="none"/>
      <path d="M77 54H117L77 112Z" fill="#24545f" stroke="none"/>
      <path d="M77 20L117 54L77 112L37 54Z M37 54H117M77 20V112" fill="none"/>
      <path d="M77 112L65 121L85 126Z" fill="#fa6745"/>
    </g>
    <path d="M87 121l7 4 5-7 3 11-8-4-4 6Z" fill="#09796e"/>
    <path d="M110 118l7 3 5-6 3 10-8-4-4 7Z" fill="#d44c33"/>
    <Star x={29} y={43} size={6}/><Star x={117} y={88} size={5}/><Star x={101} y={24} size={3}/>
  </>;
}
function Rocket(){
  return <>
    <Star x={32} y={69} size={5}/><Star x={101} y={19} size={4}/>
    <Star x={137} y={72} size={6}/><Star x={55} y={31} size={4} color="#fff9e6"/>
    <circle cx="115" cy="100" r="2" fill="#14584f"/><circle cx="26" cy="91" r="1.6" fill="#14584f"/>
    <circle cx="73" cy="20" r="1.5" fill="#14584f"/><circle cx="125" cy="48" r="1.5" fill="#14584f"/>
    <g transform="rotate(-23 34 40)">
      <circle cx="34" cy="40" r="8" fill="#fbc75d"/>
      <path d="M27 36Q9 37 22 41T50 41Q58 39 41 36" fill="none" stroke="#174347" strokeWidth="1.5"/>
    </g>
    <Cloud x={10} y={135} s={.86}/><Cloud x={26} y={126} s={.54}/><Cloud x={86} y={131} s={.64}/>
    <g transform="rotate(34 80 74)" stroke="#142f39" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M70 108Q56 125 80 149Q104 123 90 108Z" fill="#f66541" stroke="none"/>
      <path d="M74 109Q67 122 80 136Q92 121 86 109Z" fill="#ffda65" stroke="none"/>
      <path d="M64 69L50 86Q44 94 48 117L64 103L77 100M96 69L110 86Q116 94 112 117L96 103L82 100" fill="#fc6548"/>
      <path d="M67 98L65 111H95L93 98Z" fill="#21424c"/>
      <path d="M80 11C57 33 53 71 64 101H96C107 71 103 33 80 11Z" fill="#fffbec"/>
      <path d="M84 29Q102 59 88 100H95Q107 57 88 25" fill="#cfdfdc" stroke="none"/>
      <path d="M80 11Q67 24 64 40H96Q93 24 80 11Z" fill="#f76043"/>
      <path d="M62 91H98" fill="none"/>
      <circle cx="80" cy="62" r="12" fill="#ffbe53"/>
      <circle cx="80" cy="62" r="8.1" fill="#245668"/>
      <path d="M76 61l3-3" stroke="#fff"/>
      <path d="M80 81Q73 97 80 118Q87 98 80 81Z" fill="#f95942" strokeWidth="1.6"/>
    </g>
  </>;
}
function Balloon(){
  return <>
    <Cloud x={9} y={72} s={.66}/><Cloud x={102} y={116} s={.81}/>
    <path d="M66 98l7 23m21-23-7 23m-7-22v19" stroke="#263741" strokeWidth="1.6"/>
    <g stroke="#1e3640" strokeWidth="1.9" strokeLinejoin="round">
      <path d="M80 20C34 20 24 66 53 89L67 102H93L107 89C136 66 126 20 80 20Z" fill="#fa6346"/>
      <path d="M80 20C52 20 47 69 72 102H88C113 69 108 20 80 20Z" fill="#fff6db"/>
      <path d="M80 20C71 20 69 70 78 102H82C91 70 89 20 80 20Z" fill="#00927e" strokeWidth="1.3"/>
      <path d="M65 100H95L91 106H69Z" fill="#193744"/>
      <path d="M70 117H90L88 130H72Z" fill="#f5b74c"/><path d="M70 121H90"/>
    </g>
    <path d="M41 65Q52 80 60 66Q71 80 75 66Q81 80 86 66Q95 81 101 66Q111 80 119 65" fill="none" stroke="#1a3440" strokeWidth="1.5"/>
    <Star x={27} y={100} size={5}/><Star x={126} y={37} size={6}/><Star x={137} y={51} size={3}/>
  </>;
}

// The three physical cards illustrate a single clue, Flight.
export const DeckArt=memo(function DeckArt({mixed}:{mixed:boolean}){
  return <div className="deck-art" aria-hidden>
    <svg className="flight-path" viewBox="0 0 740 270" fill="none">
      <path d="M15 205C65 237 113 182 73 171C38 162 55 233 161 187M547 92C618 27 707 118 657 134C617 146 633 43 718 50" stroke="#8bb7ac" strokeWidth="2" strokeDasharray="4 8" strokeLinecap="round"/>
      <Star x={112} y={68} size={12} color="#148878"/><Star x={89} y={89} size={5} color="#fb9a48"/>
      <Star x={648} y={203} size={11} color="#f59844"/><Star x={622} y={183} size={5} color="#137e72"/>
    </svg>
    {[mixed?'Patang':'Kite','Rocket','Balloon'].map((label,i)=>
      <div className={'picture-card art-'+i} key={i}>
        <svg viewBox="0 0 160 150" className="picture">{i===0?<Kite/>:i===1?<Rocket/>:<Balloon/>}</svg>
        <b>{label}</b>
      </div>
    )}
  </div>
});
