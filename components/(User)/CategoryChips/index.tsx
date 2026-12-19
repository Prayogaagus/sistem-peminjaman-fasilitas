"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { KategoriFasilitasRow } from "@/types/venue";
import { fasilitasHref } from "@/lib/fasilitas-search-params";
import styles from "./CategoryChips.module.css";
export default function CategoryChips({categories}:{categories:KategoriFasilitasRow[]}){
 const router=useRouter(),pathname=usePathname(),params=useSearchParams();const active=params.get("kategori")??"";const query=params.toString();
 const choose=(slug:string)=>router.push(fasilitasHref(pathname,query,{kategori:slug||null}),{scroll:false});
 return <div className={styles.rail} role="group" aria-label="Kategori tempat"><button type="button" aria-pressed={!active} className={!active?styles.active:styles.chip} onClick={()=>choose("")}>Semua</button>{categories.map(category=><button key={category.id} type="button" aria-pressed={active===category.slug} className={active===category.slug?styles.active:styles.chip} onClick={()=>choose(category.slug)}>{category.nama}</button>)}</div>;
}
