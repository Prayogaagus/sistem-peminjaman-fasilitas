"use client";
import { CircleAlert } from "lucide-react";
import Button from "../../../../../components/(User)/Button";
import styles from "./error.module.css";
export default function TempatError({reset}:{error:Error & {digest?:string};reset:()=>void}){return <section className={styles.error} role="alert"><CircleAlert/><h1>Daftar tempat belum dapat dimuat</h1><p>Terjadi kendala saat mengambil data tempat. Silakan coba lagi.</p><div><Button type="button" onClick={reset}>Coba lagi</Button></div></section>}
