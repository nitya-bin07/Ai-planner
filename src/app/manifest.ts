import type {MetadataRoute} from 'next';
export default function manifest():MetadataRoute.Manifest{
  return {name:'Dayline Planner',short_name:'Dayline',start_url:'/',scope:'/',display:'standalone',background_color:'#171529',theme_color:'#342f50',
    icons:[192,512].map(n=>({src:'/icons/'+n,sizes:n+'x'+n,type:'image/png'}))}
}
