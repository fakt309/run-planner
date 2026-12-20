import Workspace from "@/components/workspace";

export default async function HomePage() {
  return (
    <div className="flex flex-col w-full max-w-300 mx-auto px-4 py-10 gap-6">
      <h1 className="font-bold text-2xl p-4">Расписание пробежек</h1>
      <Workspace />
      <footer className="mt-auto py-6 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
        <p className="max-w-2xl mx-auto leading-relaxed">
          Данные о погоде предоставлены сервисом wttr.in, а рекомендации по пробежкам формируются автоматически и носят исключительно справочный характер. Вся представленная информация передаётся «как есть» — без каких-либо гарантий точности, актуальности и ответственности за её использование. Пожалуйста, сверяйте прогноз с официальными источниками и оценивайте реальные погодные условия самостоятельно перед выходом на тренировку.
        </p>
      </footer>
    </div>
  );
}
