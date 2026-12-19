"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { SearchX } from "lucide-react";
import Blob from "../Decor/Blob";
import Splat from "../Decor/Splat";
import VenueCard from "../VenueCard";
import SearchBar from "../SearchBar";
import CategoryChips from "../CategoryChips";
import FilterDropdown from "../FilterDropdown";
import ActiveFilters from "../ActiveFilters";
import Pagination from "../Pagination";
import Button from "../Button";
import type { FacilityListItem } from "@/types/venue";
import type { FasilitasBeranda, KategoriFasilitasRow, SaranaRow } from "@/types/venue";
import styles from "./FacilityExplorer.module.css";
type Props={items:FacilityListItem[];total:number;page:number;pageCount:number;categories:KategoriFasilitasRow[];amenities:SaranaRow[];today:string};
export default function FacilityExplorer({items,total,page,pageCount,categories,amenities,today}:Props){
 const params=useSearchParams();const query=params.toString();const start=total===0?0:(page-1)*12+1;const end=Math.min(page*12,total);
 return <>
  <section className={styles.pageHead} aria-labelledby="all-venues-title"><Blob className={styles.orangeBlob}/><Blob className={styles.peachBlob} variant="peach"/><Splat className={styles.splat}/><div className={styles.headInner}>
   <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/beranda">Beranda</Link><span aria-hidden="true">›</span><span aria-current="page">Tempat</span></nav>
   <div className={styles.titleArea}><div><p className={styles.eyebrow}>Semua tempat</p><h1 id="all-venues-title">Jelajahi semua <span>tempat</span></h1><p className={styles.subtitle}>Temukan venue yang sesuai untuk acara Anda di Pangkalpinang.</p></div></div>
   <SearchBar key={params.get("q")??""}/>
   <CategoryChips categories={categories}/>
   <div className={styles.filterBar}><div className={styles.filterGroup}><FilterDropdown kind="tanggal" today={today}/><FilterDropdown kind="kapasitas" today={today}/><FilterDropdown kind="harga" today={today}/><FilterDropdown kind="sarana" amenities={amenities} today={today}/><Link className={styles.reset} href="/tempat?hal=1">Reset filter</Link></div><div className={styles.sort}><FilterDropdown kind="urut" today={today}/></div></div>
  </div></section>
  <section className={styles.results} aria-label="Daftar tempat"><div className={styles.resultsInner}>
   <ActiveFilters categories={categories} amenities={amenities}/>
   <p className={styles.resultCount} aria-live="polite">Menampilkan {start}–{end} dari {total} tempat</p>
   {total===0?<div className={styles.empty}><span className={styles.emptyIcon}><SearchX/></span><h2>Tidak ada tempat yang cocok</h2><p>Coba ubah kata kunci atau hapus sebagian filter untuk melihat lebih banyak tempat.</p><Button href="/tempat?hal=1">Reset filter</Button></div>:<>
    <div className={styles.grid}>{items.map((item)=>{const venue:FasilitasBeranda={id:item.fasilitas.id,nama:item.fasilitas.nama,slug:item.fasilitas.slug,label_lokasi:item.fasilitas.label_lokasi,kapasitas:item.fasilitas.kapasitas,harga_per_jam:item.fasilitas.harga_per_jam,status:item.fasilitas.status,rating_rata:item.fasilitas.rating_rata,jumlah_ulasan:item.fasilitas.jumlah_ulasan,foto_sampul:item.foto_sampul};return <VenueCard key={venue.id} venue={venue} rating={venue.rating_rata}/>;})}</div>
    <Pagination page={page} pageCount={pageCount} query={query}/>
   </>}
  </div></section>
 </>;
}
