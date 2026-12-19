"use client";
import { useEffect, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import styles from "./SearchBar.module.css";
export default function SearchBar(){
  const router=useRouter(), pathname=usePathname(), params=useSearchParams();
  const query=params.toString(); const current=new URLSearchParams(query).get("q")??"";
  const [value,setValue]=useState(current);
  useEffect(()=>{ if(value.trim()===current)return; const timer=window.setTimeout(()=>{const next=new URLSearchParams(query);const text=value.trim();if(text)next.set("q",text);else next.delete("q");next.set("hal","1");router.replace(`${pathname}?${next.toString()}`,{scroll:false});},300);return()=>window.clearTimeout(timer); },[value,current,pathname,query,router]);
  function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();const next=new URLSearchParams(query);const text=value.trim();if(text)next.set("q",text);else next.delete("q");next.set("hal","1");router.push(`${pathname}?${next.toString()}`,{scroll:false});}
  return <form className={styles.search} role="search" onSubmit={submit}><label className={styles.srOnly} htmlFor="venue-search">Cari tempat, lokasi, atau fasilitas</label><Search size={20} aria-hidden="true"/><input id="venue-search" value={value} onChange={event=>setValue(event.target.value)} placeholder="Cari tempat, lokasi, atau fasilitas…" type="search"/><button type="submit">Cari</button></form>;
}
