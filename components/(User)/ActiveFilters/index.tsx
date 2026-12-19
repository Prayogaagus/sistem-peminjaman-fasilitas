"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import type { KategoriFasilitasRow, SaranaRow } from "@/types/venue";
import { fasilitasHref } from "@/lib/fasilitas-search-params";
import styles from "./ActiveFilters.module.css";
export default function ActiveFilters({categories,amenities}:{categories:KategoriFasilitasRow[];amenities:SaranaRow[]}){
 const router=useRouter(),pathname=usePathname(),params=useSearchParams();const query=params.toString();const items:Array<{key:string;label:string;remove:()=>void}>=[];
 const q=params.get("q");if(q)items.push({key:"q",label:`Cari: ${q}`,remove:()=>router.push(fasilitasHref(pathname,query,{q:null}))});
 const category=params.get("kategori");if(category){const found=categories.find(x=>x.slug===category);items.push({key:"kategori",label:found?.nama??category,remove:()=>router.push(fasilitasHref(pathname,query,{kategori:null}))});}
 const date=params.get("tanggal");if(date)items.push({key:"tanggal",label:`Tanggal: ${new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(`${date}T12:00:00Z`))}`,remove:()=>router.push(fasilitasHref(pathname,query,{tanggal:null}))});
 const capacity=params.get("kapasitas");if(capacity){const label=capacity.startsWith("min:")?`Min. ${capacity.slice(4)} tamu`:capacity;items.push({key:"kapasitas",label:`Kapasitas: ${label}`,remove:()=>router.push(fasilitasHref(pathname,query,{kapasitas:null}))});}
 if(params.has("hargaMin")||params.has("hargaMax")){const format=(value:string)=>`Rp${new Intl.NumberFormat("id-ID").format(Number(value))}`;items.push({key:"harga",label:`Harga: ${format(params.get("hargaMin")??"0")}–${format(params.get("hargaMax")??"500000")}`,remove:()=>router.push(fasilitasHref(pathname,query,{hargaMin:null,hargaMax:null}))});}
 const selected=(params.get("sarana")??"").split(",").filter(Boolean).map(Number);for(const id of selected){const name=amenities.find(x=>x.id===id)?.nama??`Sarana ${id}`;items.push({key:`sarana-${id}`,label:name,remove:()=>{const rest=selected.filter(x=>x!==id);router.push(fasilitasHref(pathname,query,{sarana:rest.length?rest.join(","):null}));}});}
 if(!items.length)return null;return <div className={styles.row} aria-label="Filter aktif"><div className={styles.chips}>{items.map(item=><button className={styles.chip} type="button" key={item.key} onClick={item.remove} aria-label={`Hapus filter ${item.label}`}>{item.label}<X size={14}/></button>)}</div><button className={styles.reset} type="button" onClick={()=>router.push(`${pathname}?hal=1`,{scroll:false})}>Reset filter</button></div>;
}
