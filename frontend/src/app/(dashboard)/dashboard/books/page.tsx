'use client';
import React from 'react';
import SearchPage from '@/app/search/page';
import { useAuthStore } from '@/store/authStore';
import { CatalogWorkspace } from '@/components/workspace/CatalogWorkspace';
export default function BooksPage() { const role = useAuthStore(state => state.user?.role); return role === 'student' || !role ? <SearchPage /> : <CatalogWorkspace />; }
