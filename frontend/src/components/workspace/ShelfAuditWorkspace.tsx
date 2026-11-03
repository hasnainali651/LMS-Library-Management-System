'use client';
import React from 'react';
import { ShelfAuditPage } from '@/components/ShelfAuditPage';
import { PageHeader, Panel, TextLink } from './shared';
import '@/styles/supporting-workspace.css';

/** A workflow frame around the established capture component; the capture, API and draft behavior remain in ShelfAuditPage. */
export function ShelfAuditWorkspace() {
  return <div className="ws-stack support-shelf"><PageHeader title="Shelf audit" description="Capture a shelf, review OCR alignment, then resolve misplaced and missing titles against the catalog." action={<TextLink href="/dashboard/books">Open catalog</TextLink>} /><Panel title="Audit workflow" description="The analysis is server-backed and each completed audit remains available in the history below the capture area."><div className="support-workflow"><span><strong>01</strong>Capture or upload a shelf image</span><span><strong>02</strong>Review detected, misplaced and missing titles</span><span><strong>03</strong>Resolve exceptions in circulation or catalog</span></div></Panel><ShelfAuditPage /></div>;
}
