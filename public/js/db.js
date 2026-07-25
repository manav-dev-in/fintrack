/**
 * FinTrack - Cloud Firestore Database Service
 * Store all user data under users/{uid}/...
 */

const FinTrackDB = {
  // In-Memory Local Demo Store Fallback
  demoStore: {
    income: [
      { id: 'inc-1', amount: 5000, source: 'Tech Corp', category: 'Salary', date: '2026-07-01', notes: 'Monthly salary payout' },
      { id: 'inc-2', amount: 850, source: 'Upwork', category: 'Freelance', date: '2026-07-12', notes: 'Landing page design project' },
      { id: 'inc-3', amount: 200, source: 'Dividends', category: 'Investment', date: '2026-07-18', notes: 'Quarterly ETF payout' }
    ],
    expenses: [
      { id: 'exp-1', title: 'Monthly Rent', amount: 1400, category: 'Rent', reason: 'Apartment rent', necessary: true, date: '2026-07-02', notes: 'Auto-debit' },
      { id: 'exp-2', title: 'Grocery Shopping', amount: 260, category: 'Food', reason: 'Weekly groceries', necessary: true, date: '2026-07-05', notes: 'Organic market' },
      { id: 'exp-3', title: 'New Mechanical Keyboard', amount: 180, category: 'Shopping', reason: 'Ergonomic upgrade', necessary: false, date: '2026-07-10', notes: 'Wireless RGB' },
      { id: 'exp-4', title: 'Electricity & Gas Bill', amount: 110, category: 'Bills', reason: 'Utility bill', necessary: true, date: '2026-07-14', notes: 'Summer AC usage' }
    ],
    budgets: [
      { id: 'bgt-1', category: 'Food', monthlyBudget: 400, spentAmount: 260 },
      { id: 'bgt-2', category: 'Rent', monthlyBudget: 1400, spentAmount: 1400 },
      { id: 'bgt-3', category: 'Shopping', monthlyBudget: 200, spentAmount: 180 },
      { id: 'bgt-4', category: 'Entertainment', monthlyBudget: 150, spentAmount: 45 }
    ],
    savingsGoals: [
      { id: 'goal-1', goalName: 'Emergency Fund', targetAmount: 10000, currentAmount: 6400, deadline: '2026-12-31' },
      { id: 'goal-2', goalName: 'New MacBook Pro', targetAmount: 2500, currentAmount: 1850, deadline: '2026-09-30' },
      { id: 'goal-3', goalName: 'Japan Vacation', targetAmount: 4000, currentAmount: 1200, deadline: '2027-04-15' }
    ],
    profile: {
      displayName: 'Alex Morgan',
      email: 'alex@fintrack.app',
      photoURL: '',
      currency: 'USD',
      theme: 'light',
      language: 'en'
    }
  },

  /* --------------------------------------------------------------------------
     Profile Operations
     -------------------------------------------------------------------------- */
  async getUserProfile(uid) {
    if (typeof db !== 'undefined' && db) {
      const doc = await db.collection('users').doc(uid).collection('profile').doc('info').get();
      return doc.exists ? doc.data() : null;
    }
    return this.demoStore.profile;
  },

  async setUserProfile(uid, profileData) {
    if (typeof db !== 'undefined' && db) {
      await db.collection('users').doc(uid).collection('profile').doc('info').set(profileData, { merge: true });
    } else {
      this.demoStore.profile = { ...this.demoStore.profile, ...profileData };
    }
  },

  /* --------------------------------------------------------------------------
     Income Operations (CRUD + Realtime Snapshot)
     -------------------------------------------------------------------------- */
  subscribeIncome(uid, callback) {
    if (typeof db !== 'undefined' && db) {
      return db.collection('users').doc(uid).collection('income')
        .orderBy('date', 'desc')
        .onSnapshot(snapshot => {
          const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          callback(items);
        }, err => console.error('Income snapshot error:', err));
    } else {
      callback(this.demoStore.income);
      return () => {};
    }
  },

  async addIncome(uid, incomeData) {
    if (typeof db !== 'undefined' && db) {
      const docRef = await db.collection('users').doc(uid).collection('income').add({
        ...incomeData,
        amount: parseFloat(incomeData.amount),
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } else {
      const newItem = { id: 'inc-' + Date.now(), ...incomeData, amount: parseFloat(incomeData.amount) };
      this.demoStore.income.unshift(newItem);
      return newItem.id;
    }
  },

  async updateIncome(uid, id, incomeData) {
    if (typeof db !== 'undefined' && db) {
      await db.collection('users').doc(uid).collection('income').doc(id).update({
        ...incomeData,
        amount: parseFloat(incomeData.amount)
      });
    } else {
      const index = this.demoStore.income.findIndex(item => item.id === id);
      if (index !== -1) {
        this.demoStore.income[index] = { ...this.demoStore.income[index], ...incomeData, amount: parseFloat(incomeData.amount) };
      }
    }
  },

  async deleteIncome(uid, id) {
    if (typeof db !== 'undefined' && db) {
      await db.collection('users').doc(uid).collection('income').doc(id).delete();
    } else {
      this.demoStore.income = this.demoStore.income.filter(item => item.id !== id);
    }
  },

  /* --------------------------------------------------------------------------
     Expense Operations (CRUD + Realtime Snapshot)
     -------------------------------------------------------------------------- */
  subscribeExpenses(uid, callback) {
    if (typeof db !== 'undefined' && db) {
      return db.collection('users').doc(uid).collection('expenses')
        .orderBy('date', 'desc')
        .onSnapshot(snapshot => {
          const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          callback(items);
        }, err => console.error('Expenses snapshot error:', err));
    } else {
      callback(this.demoStore.expenses);
      return () => {};
    }
  },

  async addExpense(uid, expenseData) {
    if (typeof db !== 'undefined' && db) {
      const docRef = await db.collection('users').doc(uid).collection('expenses').add({
        ...expenseData,
        amount: parseFloat(expenseData.amount),
        necessary: Boolean(expenseData.necessary),
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } else {
      const newItem = { id: 'exp-' + Date.now(), ...expenseData, amount: parseFloat(expenseData.amount), necessary: Boolean(expenseData.necessary) };
      this.demoStore.expenses.unshift(newItem);
      return newItem.id;
    }
  },

  async updateExpense(uid, id, expenseData) {
    if (typeof db !== 'undefined' && db) {
      await db.collection('users').doc(uid).collection('expenses').doc(id).update({
        ...expenseData,
        amount: parseFloat(expenseData.amount),
        necessary: Boolean(expenseData.necessary)
      });
    } else {
      const index = this.demoStore.expenses.findIndex(item => item.id === id);
      if (index !== -1) {
        this.demoStore.expenses[index] = { ...this.demoStore.expenses[index], ...expenseData, amount: parseFloat(expenseData.amount), necessary: Boolean(expenseData.necessary) };
      }
    }
  },

  async deleteExpense(uid, id) {
    if (typeof db !== 'undefined' && db) {
      await db.collection('users').doc(uid).collection('expenses').doc(id).delete();
    } else {
      this.demoStore.expenses = this.demoStore.expenses.filter(item => item.id !== id);
    }
  },

  /* --------------------------------------------------------------------------
     Budget Operations
     -------------------------------------------------------------------------- */
  subscribeBudgets(uid, callback) {
    if (typeof db !== 'undefined' && db) {
      return db.collection('users').doc(uid).collection('budgets')
        .onSnapshot(snapshot => {
          const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          callback(items);
        });
    } else {
      callback(this.demoStore.budgets);
      return () => {};
    }
  },

  async setBudget(uid, category, monthlyBudget) {
    const budgetVal = parseFloat(monthlyBudget);
    if (typeof db !== 'undefined' && db) {
      const docRef = db.collection('users').doc(uid).collection('budgets').doc(category);
      await docRef.set({ category, monthlyBudget: budgetVal, updatedAt: new Date().toISOString() }, { merge: true });
    } else {
      const index = this.demoStore.budgets.findIndex(b => b.category === category);
      if (index !== -1) {
        this.demoStore.budgets[index].monthlyBudget = budgetVal;
      } else {
        this.demoStore.budgets.push({ id: 'bgt-' + Date.now(), category, monthlyBudget: budgetVal, spentAmount: 0 });
      }
    }
  },

  async deleteBudget(uid, category) {
    if (typeof db !== 'undefined' && db) {
      await db.collection('users').doc(uid).collection('budgets').doc(category).delete();
    } else {
      this.demoStore.budgets = this.demoStore.budgets.filter(b => b.category !== category);
    }
  },

  /* --------------------------------------------------------------------------
     Savings Goals Operations
     -------------------------------------------------------------------------- */
  subscribeSavingsGoals(uid, callback) {
    if (typeof db !== 'undefined' && db) {
      return db.collection('users').doc(uid).collection('savingsGoals')
        .onSnapshot(snapshot => {
          const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          callback(items);
        });
    } else {
      callback(this.demoStore.savingsGoals);
      return () => {};
    }
  },

  async addSavingsGoal(uid, goalData) {
    if (typeof db !== 'undefined' && db) {
      const docRef = await db.collection('users').doc(uid).collection('savingsGoals').add({
        ...goalData,
        targetAmount: parseFloat(goalData.targetAmount),
        currentAmount: parseFloat(goalData.currentAmount || 0),
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } else {
      const newItem = {
        id: 'goal-' + Date.now(),
        ...goalData,
        targetAmount: parseFloat(goalData.targetAmount),
        currentAmount: parseFloat(goalData.currentAmount || 0)
      };
      this.demoStore.savingsGoals.unshift(newItem);
      return newItem.id;
    }
  },

  async updateSavingsGoal(uid, id, goalData) {
    if (typeof db !== 'undefined' && db) {
      await db.collection('users').doc(uid).collection('savingsGoals').doc(id).update({
        ...goalData,
        targetAmount: parseFloat(goalData.targetAmount),
        currentAmount: parseFloat(goalData.currentAmount)
      });
    } else {
      const index = this.demoStore.savingsGoals.findIndex(g => g.id === id);
      if (index !== -1) {
        this.demoStore.savingsGoals[index] = { ...this.demoStore.savingsGoals[index], ...goalData, targetAmount: parseFloat(goalData.targetAmount), currentAmount: parseFloat(goalData.currentAmount) };
      }
    }
  },

  async deleteSavingsGoal(uid, id) {
    if (typeof db !== 'undefined' && db) {
      await db.collection('users').doc(uid).collection('savingsGoals').doc(id).delete();
    } else {
      this.demoStore.savingsGoals = this.demoStore.savingsGoals.filter(g => g.id !== id);
    }
  }
};
