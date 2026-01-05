export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center text-sm text-zinc-600 dark:text-zinc-400">
          © {currentYear} 메랜틱톡. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

