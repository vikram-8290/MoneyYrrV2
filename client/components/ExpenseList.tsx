interface Expense {
  _id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

interface ExpenseListProps {
  expenses: Expense[];
}

const categoryIcons: { [key: string]: string } = {
  'Food & Dining': '🍽️',
  'Transportation': '🚗',
  'Shopping': '🛍️',
  'Entertainment': '🎬',
  'Bills & Utilities': '💡',
  'Healthcare': '🏥',
  'Education': '📚',
  'Travel': '✈️',
  'Other': '📦',
};

const categoryColors: { [key: string]: string } = {
  'Food & Dining': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  'Transportation': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  'Shopping': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  'Entertainment': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  'Bills & Utilities': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  'Healthcare': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  'Education': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  'Travel': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  'Other': 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
};

export default function ExpenseList({ expenses }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📭</div>
        <p className="text-gray-500 dark:text-gray-400 text-lg">No expenses found</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Start by adding your first expense!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {expenses.map((expense, index) => (
        <div
          key={expense._id}
          className="bg-gradient-to-r from-white to-gray-50 dark:from-slate-700 dark:to-slate-600 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 dark:border-gray-600"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              {/* Category Icon */}
              <div className="text-2xl">
                {categoryIcons[expense.category] || '📦'}
              </div>

              {/* Expense Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryColors[expense.category] || categoryColors['Other']}`}>
                    {expense.category}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(expense.date).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <p className="text-gray-900 dark:text-white font-medium truncate">
                  {expense.description || 'No description'}
                </p>
              </div>
            </div>

            {/* Amount */}
            <div className="text-right">
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                ₹{expense.amount.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      ))}

      {expenses.length >= 5 && (
        <div className="text-center pt-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing latest {expenses.length} expenses
          </p>
        </div>
      )}
    </div>
  );
}