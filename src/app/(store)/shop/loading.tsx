export default function Loading() {
  return <div className="wrap animate-pulse pb-28 pt-14" role="status" aria-label="Loading"><div className="h-12 w-72 max-w-full bg-linen" /><div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i}><div className="aspect-[4/5] bg-linen" /><div className="mt-4 h-5 w-2/3 bg-linen" /></div>)}</div></div>;
}
