import type { Metadata } from 'next';
import { HistoriaView } from '@/components/historia/HistoriaView';
import { BOOK } from '@/domains/historia/content';
import { buildShareMetadata } from '@/lib/shareMetadata';

export const metadata: Metadata = buildShareMetadata({
  title: 'História',
  description: `Resumo público de ${BOOK.title}, de ${BOOK.author} (${BOOK.year}). A fonte é o livro; o volume cobre ${BOOK.period}.`,
  imageUrl: '/imgs/historia-livro-capa.png',
  path: '/historia',
});

export default function HistoriaPage() {
  return <HistoriaView />;
}



