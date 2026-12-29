import { notFound } from "next/navigation";
/** Unknown addresses get the shop's own "not found" page, with navigation. */
export default function Missing() { notFound(); }
