import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
      <div className="text-center max-w-2xl mx-auto px-4">
        <div className="flex flex-col items-center gap-4 mb-4">
          <img
            src="/tictok.gif"
            alt="메랜틱톡"
            className="w-16 h-16 object-contain"
          />
          <h1 className="text-4xl font-bold text-black dark:text-zinc-50">
            메랜틱톡에 오신 것을 환영합니다
          </h1>
        </div>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8">
          메이플랜드 버프 타이머를 사용하여 게임을 더 효율적으로 즐기세요.
        </p>
        <Link
          href="/buff-timer"
          className="inline-block px-6 py-3 bg-black dark:bg-zinc-50 text-white dark:text-black rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
        >
          버프 타이머 시작하기
        </Link>
      </div>
    </div>
  );
}
