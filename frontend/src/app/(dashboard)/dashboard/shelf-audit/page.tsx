'use client';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/Skeleton';
const ShelfAuditWorkspace = dynamic(() => import('@/components/workspace/ShelfAuditWorkspace').then(mod => mod.ShelfAuditWorkspace), { ssr: false, loading: () => <Skeleton className="h-96 w-full rounded-xl" /> });
export default function ShelfAuditRoute() { return <ShelfAuditWorkspace />; }
