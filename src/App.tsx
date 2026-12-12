import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { DayNavigator } from './components/DayNavigator';
import { Header } from './components/Header';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { TodoStats } from './components/TodoStats';
import { WelcomeModal } from './components/WelcomeModal';
import { useTodos } from './hooks/useTodos';

export function App() {
  const {
    today,
    selectedDate,
    setSelectedDate,
    overdueCount,
    moveOverdueToToday,
    filteredTodos,
    categories,
    categoriesMap,
    categoryCounts,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    theme,
    toggleTheme,
    userName,
    updateUserName,
    storageError,
    stats,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    clearCompleted,
    addCategory,
    deleteCategory,
  } = useTodos();

  const [isEditingName, setIsEditingName] = useState(false);
  const isModalOpen = userName === null || isEditingName;

  return (
    <div className="app-shell">
      <div className="app-container">
        <Header
          theme={theme}
          userName={userName}
          onToggleTheme={toggleTheme}
          onEditUserName={() => setIsEditingName(true)}
        />

        {storageError && (
          <div className="storage-banner" role="alert">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{storageError}</span>
          </div>
        )}

        <main className="workspace">
          <TodoStats
            filter={filter}
            onFilterChange={setFilter}
            categories={categories}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            categoryCounts={categoryCounts}
            onAddCategory={addCategory}
            onDeleteCategory={deleteCategory}
            totalCount={stats.totalCount}
            activeCount={stats.activeCount}
            completedCount={stats.completedCount}
            progressPercent={stats.progressPercent}
            onClearCompleted={clearCompleted}
          />

          <section className="board-panel" aria-label="Рабочая область задач">
            <DayNavigator
              date={selectedDate}
              today={today}
              overdueCount={overdueCount}
              onChange={setSelectedDate}
              onMoveOverdue={moveOverdueToToday}
            />
            <TodoForm
              categories={categories}
              activeCategoryFilter={categoryFilter}
              onAdd={addTodo}
            />
            <TodoList
              todos={filteredTodos}
              totalCount={stats.totalCount}
              filter={filter}
              categories={categories}
              categoriesMap={categoriesMap}
              onToggle={toggleTodo}
              onUpdate={updateTodo}
              onDelete={deleteTodo}
            />
          </section>
        </main>
      </div>

      <WelcomeModal
        key={isModalOpen ? (userName ?? 'first-visit') : 'closed'}
        isOpen={isModalOpen}
        initialName={userName}
        canDismiss={userName !== null}
        onSave={updateUserName}
        onClose={() => setIsEditingName(false)}
      />
    </div>
  );
}

export default App;
