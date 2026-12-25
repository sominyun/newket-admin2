import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { chapters } from "../components/guide/chapters";
import { AdminNavbar } from "../components/layout/AdminNavbar";

export default function Guide() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash]);

  return (
    <div className="min-h-screen bg-white">
      <AdminNavbar />
      <div className="mx-auto max-w-7xl gap-10 px-6 lg:flex">
        <nav
          aria-label="사용설명서 목차"
          className="shrink-0 space-y-5 py-8 text-sm lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:overflow-y-auto"
        >
          {chapters.map((chapter, index) => (
            <div key={chapter.title}>
              <p className="font-semibold text-gray-900">
                {index + 1}. {chapter.title}
              </p>
              <ul className="mt-2 space-y-1 border-l border-gray-200">
                {chapter.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block py-1 pl-4 text-gray-600 hover:text-primary-600"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <main className="min-w-0 flex-1 space-y-16 py-8 text-gray-700">
          <header className="space-y-3">
            <h1 className="text-3xl font-bold text-gray-900">사용설명서</h1>
            <p className="leading-7">
              티켓을 추가하는 순서와, 중간에 막혔을 때 무엇을 하면 되는지
              정리했습니다. 화면 속 이름, 사진, 링크는 모두 예시입니다.
            </p>
          </header>

          {chapters.map((chapter, index) => (
            <section key={chapter.title} className="space-y-12">
              <h2 className="border-b border-gray-200 pb-3 text-2xl font-bold text-gray-900">
                {index + 1}. {chapter.title}
              </h2>
              {chapter.sections.map((section) => (
                <article
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-6 space-y-5 leading-7"
                >
                  <h3 className="text-xl font-semibold text-gray-900">
                    {section.title}
                  </h3>
                  {section.body}
                </article>
              ))}
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
