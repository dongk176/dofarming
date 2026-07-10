import Link from "next/link";
import { businessInfo, type LegalDocument } from "@/lib/legal-documents";

const clauseMarks = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

export function LegalDocumentView({ document }: { document: LegalDocument }) {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="border border-white/10 bg-surface-raised p-5 sm:p-6">
        <p className="text-[13px] font-bold text-dopamine-lime">Legal</p>
        <h1 className="mt-2 text-[26px] font-black text-white sm:text-[36px]">{document.title}</h1>
        <p className="mt-3 text-[14px] leading-6 text-zinc-400">{document.subtitle}</p>
        <div className="mt-5 grid gap-2 text-[12px] text-zinc-500 sm:grid-cols-2">
          <p>시행일: {document.effectiveDate}</p>
          <p>최종 수정일: {document.updatedDate}</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            className="inline-flex h-10 items-center justify-center border border-white/10 bg-white/[0.04] px-4 text-[13px] font-semibold text-zinc-100 transition hover:bg-white/[0.08]"
            href="/legal/terms"
          >
            서비스 이용약관
          </Link>
          <Link
            className="inline-flex h-10 items-center justify-center border border-white/10 bg-white/[0.04] px-4 text-[13px] font-semibold text-zinc-100 transition hover:bg-white/[0.08]"
            href="/legal/privacy"
          >
            개인정보처리방침
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        {document.articles.map((article) => (
          <article className="border border-white/10 bg-black/10 p-4 sm:p-5" key={article.title}>
            <h2 className="text-[18px] font-black leading-snug text-white sm:text-[21px]">{article.title}</h2>
            <div className="mt-3 space-y-2.5">
              {article.clauses.map((clause, index) => (
                <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-[14px] leading-7 text-zinc-300" key={`${article.title}-${index}`}>
                  <span className="font-bold text-zinc-100">{clauseMarks[index] ?? `${index + 1}.`}</span>
                  <span>{clause}</span>
                </p>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="border border-dopamine-lime/20 bg-dopamine-lime/5 p-4 sm:p-5">
        <h2 className="text-[17px] font-black text-white">사업자 및 고객센터</h2>
        <dl className="mt-3 grid gap-2 text-[13px] text-zinc-300 sm:grid-cols-2">
          <div>
            <dt className="text-zinc-500">상호 / 대표</dt>
            <dd className="mt-1 font-semibold text-zinc-100">
              {businessInfo.companyName} / {businessInfo.representative}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">사업자등록번호</dt>
            <dd className="mt-1 font-semibold text-zinc-100">{businessInfo.businessRegistrationNumber}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">통신판매업 신고번호</dt>
            <dd className="mt-1 font-semibold text-zinc-100">{businessInfo.mailOrderSalesNumber}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">고객센터</dt>
            <dd className="mt-1 font-semibold text-zinc-100">
              {businessInfo.phone} / {businessInfo.email}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-zinc-500">주소</dt>
            <dd className="mt-1 font-semibold text-zinc-100">{businessInfo.address}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

