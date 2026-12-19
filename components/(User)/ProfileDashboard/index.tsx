"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Building2, CalendarDays, Check, Clock3, Mail, Phone, ShieldCheck, UserRound, Eye, EyeOff, ClipboardList } from "lucide-react";
import Button from "../Button";
import StatusPill, { type BookingStatus } from "../StatusPill";
import BookingDetailModal, { type ProfileBooking } from "../BookingDetailModal";
import ReceiptModal from "../ReceiptModal";
import { gantiKataSandi, updateProfil } from "@/app/(Dashboard)/(User)/profil/actions";
import type { PenggunaRow } from "@/types/venue";
import styles from "./ProfileDashboard.module.css";
type Stat = { label: string; value: number; icon: "all"|"wait"|"active"|"done" };
type Props = { user: PenggunaRow; bookings: ProfileBooking[]; stats: Stat[]; upcomingIds: string[] };
const filters: Array<{ id: "semua"|BookingStatus; label: string }> = [{id:"semua",label:"Semua"},{id:"menunggu",label:"Menunggu"},{id:"disetujui",label:"Disetujui"},{id:"berlangsung",label:"Berlangsung"},{id:"ditolak",label:"Ditolak"},{id:"dibatalkan",label:"Dibatalkan"},{id:"selesai",label:"Selesai"}];
const rupiah = (v: number) => new Intl.NumberFormat("id-ID", { style:"currency",currency:"IDR",maximumFractionDigits:0 }).format(Number(v));
const fmtDate = (v: string, options: Intl.DateTimeFormatOptions = { day:"numeric",month:"long",year:"numeric" }) => new Intl.DateTimeFormat("id-ID",{...options,timeZone:"UTC"}).format(new Date(`${v.slice(0,10)}T12:00:00Z`));
export default function ProfileDashboard({ user, bookings, stats, upcomingIds }: Props) {
  const router=useRouter(), search=useSearchParams(), path=usePathname();
  const [profile,setProfile]=useState(user);
  const [filter,setFilter]=useState<(typeof filters)[number]["id"]>("semua");
  const [settingsTab,setSettingsTab]=useState<"personal"|"password">("personal");
  const [showPassword,setShowPassword]=useState({old:false,next:false,repeat:false});
  const [toast,setToast]=useState(""); const [errors,setErrors]=useState<Record<string,string>>({}); const [busy,startTransition]=useTransition();
  const settingsRef=useRef<HTMLElement>(null), nameRef=useRef<HTMLInputElement>(null), oldPasswordRef=useRef<HTMLInputElement>(null), lastTrigger=useRef<HTMLElement|null>(null);
  const filtered=useMemo(()=>bookings.filter((row)=>filter==="semua"||row.peminjaman.status===filter),[bookings,filter]);
  const selectedId=search.get("detail")??search.get("struk"); const modalType=search.has("detail")?"detail":search.has("struk")?"struk":null;
  const selected=bookings.find((row)=>row.peminjaman.id===selectedId);
  useEffect(()=>{ if(!toast)return; const timer=window.setTimeout(()=>setToast(""),4000); return ()=>window.clearTimeout(timer); },[toast]);
  function openModal(id:string,type:"detail"|"struk",trigger:HTMLElement) { lastTrigger.current=trigger; router.push(`${path}?${type}=${encodeURIComponent(id)}`,{scroll:false}); }
  function closeModal(){ if(window.history.state?.idx>0) router.back(); else router.replace(path,{scroll:false}); }
  function editSettings(tab:"personal"|"password") { setSettingsTab(tab); settingsRef.current?.scrollIntoView({behavior:"smooth",block:"start"}); window.setTimeout(()=> (tab==="personal"?nameRef.current:oldPasswordRef.current)?.focus(),250); }
  function changeTab<T extends string>(event:KeyboardEvent<HTMLButtonElement>, ids:T[], current:T, set:(x:T)=>void) { if(!["ArrowRight","ArrowLeft"].includes(event.key))return; event.preventDefault(); const index=ids.indexOf(current); set(ids[(index+(event.key==="ArrowRight"?1:ids.length-1))%ids.length]); }
  function submitProfile(event:FormEvent<HTMLFormElement>){event.preventDefault(); const data=new FormData(event.currentTarget); const values={nama:String(data.get("nama")||""),email:String(data.get("email")||""),no_hp:String(data.get("no_hp")||"")}; startTransition(async()=>{const result=await updateProfil(values);setErrors(result.errors??{});setToast(result.message);if(result.ok)setProfile(current=>({...current,nama_lengkap:values.nama.trim(),email:values.email.trim(),no_hp:values.no_hp.trim()||null}));});}
  function submitPassword(event:FormEvent<HTMLFormElement>){event.preventDefault();const form=event.currentTarget;const data=new FormData(form);startTransition(async()=>{const result=await gantiKataSandi({lama:String(data.get("lama")||""),baru:String(data.get("baru")||""),ulangi:String(data.get("ulangi")||"")});setErrors(result.errors??{});setToast(result.message);if(result.ok)form.reset();});}
  const complete=(status:string)=>["disetujui","berlangsung","selesai"].includes(status);
  return <div className={styles.page}>
    <header className={styles.pageHeading}><p className={styles.eyebrow}>AKUN PEMINJAM</p><h1>Profil Saya</h1><p>Kelola informasi akun dan pantau peminjaman tempat Anda.</p></header>
    <div className={styles.layout}>
      <aside className={styles.sidebar}><section className={styles.profileCard}><div className={styles.avatar}>{profile.nama_lengkap.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div><h2>{profile.nama_lengkap}</h2>{profile.terverifikasi&&<span className={styles.verified}><ShieldCheck size={15}/> Akun terverifikasi</span>}
        <div className={styles.profileInfo}><ProfileInfo icon={<Mail/>} title="Email" value={profile.email||"Belum diisi"}/><ProfileInfo icon={<Phone/>} title="Nomor HP" value={profile.no_hp||"Belum diisi"}/><ProfileInfo icon={<Building2/>} title="Instansi" value={profile.instansi||"Belum diisi"}/></div>
        <Button type="button" fullWidth onClick={()=>editSettings("personal")}>Edit Profil</Button><Button type="button" variant="ghost" fullWidth onClick={()=>editSettings("personal")}>Pengaturan Akun</Button>
      </section></aside>
      <div className={styles.content}>
        <section className={styles.stats} aria-label="Ringkasan peminjaman">{stats.map((stat)=><article className={styles.stat} key={stat.label}><span className={styles.statIcon}>{stat.icon==="all"?<ClipboardList/>:stat.icon==="wait"?<Clock3/>:stat.icon==="active"?<CalendarDays/>:<Check/>}</span><strong>{stat.value}</strong><span>{stat.label}</span></article>)}</section>
        <section className={styles.panel} aria-labelledby="bookings-title"><div className={styles.panelTitle}><div><p className={styles.eyebrow}>AKTIVITAS</p><h2 id="bookings-title">Peminjaman Saya</h2></div></div>
          <div className={styles.tabsScroll}><div className={styles.pills} role="tablist" aria-label="Filter status peminjaman">{filters.map((item)=><button key={item.id} type="button" role="tab" id={`filter-${item.id}`} aria-selected={filter===item.id} aria-controls="booking-panel" tabIndex={filter===item.id?0:-1} className={filter===item.id?styles.activePill:styles.pill} onClick={()=>setFilter(item.id)} onKeyDown={e=>changeTab(e,filters.map(x=>x.id),filter,setFilter)}>{item.label}</button>)}</div></div>
          <div id="booking-panel" role="tabpanel" aria-labelledby={`filter-${filter}`} className={styles.bookingList}>
            {filtered.length===0?<div className={styles.empty}><ClipboardList/><strong>Belum ada peminjaman dengan status ini</strong><span>Permohonan Anda akan tampil di sini.</span></div>:filtered.map(({peminjaman:b,fasilitas,foto,struk,ulasan})=><article className={styles.booking} key={b.id}>
              <div className={styles.bookingImage}><Image src={foto?.url??"/images/venue-placeholder.svg"} alt={foto?.teks_alt??`Foto ${fasilitas.nama}`} fill sizes="168px"/></div>
              <div className={styles.bookingMain}><StatusPill status={b.status}/><h3>{b.nama_acara}</h3><p>{fasilitas.nama} <span>·</span> {fmtDate(b.tanggal)} <span>·</span> {b.jam_mulai.slice(0,5)}–{b.jam_selesai.slice(0,5)}</p><small>{fasilitas.alamat}</small>
                <div className={styles.bookingActions}><Button variant="ghost" type="button" onClick={e=>openModal(b.id,"detail",e.currentTarget)}>Lihat Detail</Button>{b.status==="selesai"&&!ulasan&&<Button variant="ghost" type="button" onClick={e=>openModal(b.id,"detail",e.currentTarget)}>Tulis ulasan</Button>}{complete(b.status)&&struk&&<Button variant="ghost" type="button" onClick={e=>openModal(b.id,"struk",e.currentTarget)}>Lihat Struk</Button>}</div>
              </div><strong className={styles.bookingPrice}>{rupiah(b.total_biaya)}</strong>
            </article>)}</div>
        </section>
        <section className={styles.panel} aria-labelledby="upcoming-title"><div className={styles.panelTitle}><div><p className={styles.eyebrow}>JANGAN LEWATKAN</p><h2 id="upcoming-title">Jadwal Mendatang</h2></div></div>
          <div className={styles.upcomingList}>{upcomingIds.flatMap(id=>bookings.filter(x=>x.peminjaman.id===id)).map(({peminjaman:b,fasilitas})=><article className={styles.upcoming} key={b.id}><div className={styles.dateBox}><strong>{fmtDate(b.tanggal,{day:"2-digit"})}</strong><span>{fmtDate(b.tanggal,{month:"short"})}</span></div><div className={styles.upcomingText}><h3>{b.nama_acara}</h3><p>{fasilitas.nama}</p></div><span className={styles.upcomingTime}><Clock3 size={16}/>{b.jam_mulai.slice(0,5)}–{b.jam_selesai.slice(0,5)}</span></article>)}{!upcomingIds.length&&<div className={styles.empty}>Belum ada jadwal mendatang.</div>}</div>
        </section>
        <section className={styles.panel} id="account-settings" ref={settingsRef} aria-labelledby="settings-title"><div className={styles.panelTitle}><div><p className={styles.eyebrow}>PREFERENSI</p><h2 id="settings-title">Pengaturan Akun</h2></div></div>
          <div className={styles.lineTabs} role="tablist" aria-label="Pengaturan akun">{([ ["personal","Informasi Pribadi"],["password","Kata Sandi"]] as const).map(([id,label])=><button key={id} type="button" role="tab" id={`setting-${id}`} aria-selected={settingsTab===id} aria-controls="settings-panel" tabIndex={settingsTab===id?0:-1} className={settingsTab===id?styles.lineActive:styles.lineTab} onClick={()=>setSettingsTab(id)} onKeyDown={e=>changeTab(e,["personal","password"],settingsTab,setSettingsTab)}>{label}</button>)}</div>
          <div id="settings-panel" role="tabpanel" aria-labelledby={`setting-${settingsTab}`} className={styles.formPanel}>{settingsTab==="personal"?<form onSubmit={submitProfile} noValidate><Field label="Nama lengkap" name="nama" defaultValue={profile.nama_lengkap} icon={<UserRound/>} error={errors.nama} inputRef={nameRef}/><Field label="Email" name="email" type="email" defaultValue={profile.email} icon={<Mail/>} error={errors.email}/><Field label="Nomor HP" name="no_hp" defaultValue={profile.no_hp??""} icon={<Phone/>} error={errors.no_hp}/><Button type="submit" disabled={busy}>{busy?"Menyimpan…":"Simpan Perubahan"}</Button></form>:<form onSubmit={submitPassword} noValidate>{([ ["lama","Kata sandi saat ini","old"],["baru","Kata sandi baru","next"],["ulangi","Ulangi kata sandi baru","repeat"]] as const).map(([name,label,key],index)=><PasswordField key={name} name={name} label={label} visible={showPassword[key]} toggle={()=>setShowPassword(prev=>({...prev,[key]:!prev[key]}))} error={errors[name]} inputRef={index===0?oldPasswordRef:undefined}/>)}<p className={styles.hint}>Minimal 8 karakter, kombinasi huruf dan angka.</p><Button type="submit" disabled={busy}>{busy?"Menyimpan…":"Simpan Perubahan"}</Button></form>}</div>
        </section>
        <section className={styles.panel} aria-labelledby="history-title"><div className={styles.panelTitle}><div><p className={styles.eyebrow}>ARSIP</p><h2 id="history-title">Riwayat Peminjaman</h2></div></div>
          <div className={styles.tableWrap}><table><thead><tr><th>Acara</th><th>Tempat</th><th>Tanggal</th><th>Status</th></tr></thead><tbody>{bookings.filter(x=>x.peminjaman.status==="selesai").map(({peminjaman:b,fasilitas})=><tr key={b.id}><td>{b.nama_acara}</td><td>{fasilitas.nama}</td><td>{fmtDate(b.tanggal)}</td><td><StatusPill status="selesai"/></td></tr>)}</tbody></table></div>
          <div className={styles.historyCards}>{bookings.filter(x=>x.peminjaman.status==="selesai").map(({peminjaman:b,fasilitas})=><article key={b.id}><div><strong>{b.nama_acara}</strong><StatusPill status="selesai"/></div><span>{fasilitas.nama}</span><small>{fmtDate(b.tanggal)}</small></article>)}</div>
        </section>
      </div>
    </div>
    {toast&&<div className={styles.toast} role="status">{toast}<button type="button" aria-label="Tutup notifikasi" onClick={()=>setToast("")}>×</button></div>}
    {selected&&modalType==="detail"&&<BookingDetailModal item={selected} onClose={closeModal} onReceipt={()=>router.replace(`${path}?struk=${encodeURIComponent(selected.peminjaman.id)}`,{scroll:false})}/>}
    {selected&&modalType==="struk"&&<ReceiptModal item={selected} onClose={closeModal}/>}
  </div>;
}
function ProfileInfo({icon,title,value}:{icon:React.ReactNode;title:string;value:string}){return <div className={styles.profileInfoItem}><span>{icon}</span><div><small>{title}</small><strong>{value}</strong></div></div>}
function Field({label,name,type="text",defaultValue,icon,error,inputRef}:{label:string;name:string;type?:string;defaultValue?:string;icon:React.ReactNode;error?:string;inputRef?:React.RefObject<HTMLInputElement|null>}){return <label className={styles.field}><span>{label}</span><span className={styles.inputWrap}><span>{icon}</span><input ref={inputRef} name={name} type={type} defaultValue={defaultValue} aria-invalid={!!error} aria-describedby={error?`${name}-error`:undefined}/></span>{error&&<small className={styles.error} id={`${name}-error`}>{error}</small>}</label>}
function PasswordField({name,label,visible,toggle,error,inputRef}:{name:string;label:string;visible:boolean;toggle:()=>void;error?:string;inputRef?:React.RefObject<HTMLInputElement|null>}){return <label className={styles.field}><span>{label}</span><span className={styles.inputWrap}><span><ShieldCheck/></span><input ref={inputRef} name={name} type={visible?"text":"password"} autoComplete="current-password" aria-invalid={!!error} aria-describedby={error?`${name}-error`:undefined}/><button type="button" aria-label={visible?`Sembunyikan ${label.toLowerCase()}`:`Tampilkan ${label.toLowerCase()}`} onClick={toggle}>{visible?<EyeOff/>:<Eye/>}</button></span>{error&&<small id={`${name}-error`} className={styles.error}>{error}</small>}</label>}
