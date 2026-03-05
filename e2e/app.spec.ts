import { test, expect } from '@playwright/test'
import { captureScreenshot } from './helpers'

// ─── helpers ──────────────────────────────────────────────────────────────────
async function clearStorage(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    localStorage.removeItem('darkTodo_todos')
    localStorage.removeItem('darkTodo_theme')
  })
}

// ─── Tests ────────────────────────────────────────────────────────────────────

test.describe('DarkTodo App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await clearStorage(page)
    await page.reload()
  })

  // ── 1. Add todo via Enter key ──────────────────────────────────────────────
  test('happy path: user types todo and presses Enter — todo appears with unchecked checkbox', async ({ page }) => {
    const input = page.getByLabel('New todo input')
    await input.fill('Buy milk')
    await input.press('Enter')

    const todoList = page.getByLabel('Todo list')
    await expect(todoList.getByText('Buy milk')).toBeVisible()

    // Checkbox should be unchecked (not filled with accent color = no checkmark svg)
    const checkbox = page.getByRole('button', { name: 'Mark as complete' }).first()
    await expect(checkbox).toBeVisible()

    // Input should be cleared after adding
    await expect(input).toHaveValue('')

    await captureScreenshot(page, '01-add-todo-enter')
  })

  // ── 2. Complete a todo ─────────────────────────────────────────────────────
  test('happy path: clicking checkbox marks todo as complete with strikethrough and decrements count', async ({ page }) => {
    const input = page.getByLabel('New todo input')
    await input.fill('Write tests')
    await page.getByRole('button', { name: 'Add todo' }).click()
    await input.fill('Read docs')
    await page.getByRole('button', { name: 'Add todo' }).click()

    // Count shows 2 items left
    await expect(page.getByText('2 items left')).toBeVisible()

    // Click checkbox on first todo
    await page.getByRole('button', { name: 'Mark as complete' }).first().click()

    // Count decrements to 1
    await expect(page.getByText('1 item left')).toBeVisible()

    // Text has strikethrough style (line-through class applied)
    const completedText = page.getByText('Write tests')
    await expect(completedText).toHaveClass(/line-through/)

    await captureScreenshot(page, '02-complete-todo')
  })

  // ── 3. Delete a todo ───────────────────────────────────────────────────────
  test('happy path: clicking delete button removes the todo', async ({ page }) => {
    const input = page.getByLabel('New todo input')
    await input.fill('Task to delete')
    await input.press('Enter')

    await expect(page.getByText('Task to delete')).toBeVisible()

    // Hover to reveal delete button, then click it
    const todoItem = page.locator('li').filter({ hasText: 'Task to delete' })
    await todoItem.hover()
    await todoItem.getByRole('button', { name: /Delete/ }).click()

    await expect(page.getByText('Task to delete')).not.toBeVisible()

    await captureScreenshot(page, '03-delete-todo')
  })

  // ── 4. Dark mode toggle ────────────────────────────────────────────────────
  test('happy path: clicking dark mode toggle switches to dark theme and icon changes', async ({ page }) => {
    // Initially light mode — moon icon visible
    await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible()

    // Click toggle → dark mode
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()

    // Now in dark mode — sun icon visible
    await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()

    // data-theme attribute should be dark
    await expect(page.locator('[data-theme]')).toHaveAttribute('data-theme', 'dark')

    await captureScreenshot(page, '04-dark-mode')
  })

  // ── 5. Filter tabs ─────────────────────────────────────────────────────────
  test('filter: Active shows only incomplete todos; Completed shows only finished todos', async ({ page }) => {
    const input = page.getByLabel('New todo input')

    await input.fill('Active task 1')
    await input.press('Enter')
    await input.fill('Active task 2')
    await input.press('Enter')
    await input.fill('Completed task')
    await input.press('Enter')

    // Complete the third todo
    const checkboxes = page.getByRole('button', { name: 'Mark as complete' })
    await checkboxes.nth(2).click()

    // Click Active filter
    await page.getByRole('button', { name: 'Filter: active' }).click()
    await expect(page.getByText('Active task 1')).toBeVisible()
    await expect(page.getByText('Active task 2')).toBeVisible()
    await expect(page.getByText('Completed task')).not.toBeVisible()

    await captureScreenshot(page, '05a-filter-active')

    // Click Completed filter
    await page.getByRole('button', { name: 'Filter: completed' }).click()
    await expect(page.getByText('Completed task')).toBeVisible()
    await expect(page.getByText('Active task 1')).not.toBeVisible()
    await expect(page.getByText('Active task 2')).not.toBeVisible()

    await captureScreenshot(page, '05b-filter-completed')

    // Click All filter
    await page.getByRole('button', { name: 'Filter: all' }).click()
    await expect(page.getByText('Active task 1')).toBeVisible()
    await expect(page.getByText('Completed task')).toBeVisible()
  })

  // ── 6. Clear Completed ─────────────────────────────────────────────────────
  test('clear completed: removes all completed todos while keeping active ones', async ({ page }) => {
    const input = page.getByLabel('New todo input')

    await input.fill('Keep me')
    await input.press('Enter')
    await input.fill('Delete me 1')
    await input.press('Enter')
    await input.fill('Delete me 2')
    await input.press('Enter')

    // Complete 2nd and 3rd
    const checkboxes = page.getByRole('button', { name: 'Mark as complete' })
    await checkboxes.nth(1).click()
    await checkboxes.nth(1).click() // now 3rd (index shifts)

    // Click Clear Completed
    await page.getByRole('button', { name: 'Clear Completed' }).click()

    await expect(page.getByText('Keep me')).toBeVisible()
    await expect(page.getByText('Delete me 1')).not.toBeVisible()
    await expect(page.getByText('Delete me 2')).not.toBeVisible()

    await captureScreenshot(page, '06-clear-completed')
  })

  // ── 7. Persistence across page refresh ────────────────────────────────────
  test('persistence: todos and dark mode preference survive a page reload', async ({ page }) => {
    const input = page.getByLabel('New todo input')
    await input.fill('Persistent todo')
    await input.press('Enter')

    // Enable dark mode
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('[data-theme]')).toHaveAttribute('data-theme', 'dark')

    // Reload
    await page.reload()

    // Todo is still there
    await expect(page.getByText('Persistent todo')).toBeVisible()

    // Dark mode is still active
    await expect(page.locator('[data-theme]')).toHaveAttribute('data-theme', 'dark')

    await captureScreenshot(page, '07-persistence')
  })

  // ── 8. Empty input submission ──────────────────────────────────────────────
  test('edge case: submitting empty input does not add a todo', async ({ page }) => {
    const input = page.getByLabel('New todo input')

    // Press Enter with empty input
    await input.press('Enter')
    await expect(page.getByText('No tasks yet')).toBeVisible()

    // Click Add with empty input
    await page.getByRole('button', { name: 'Add todo' }).click()
    await expect(page.getByText('No tasks yet')).toBeVisible()

    await captureScreenshot(page, '08-empty-input')
  })

  // ── 9. Whitespace-only input ───────────────────────────────────────────────
  test('edge case: whitespace-only input is trimmed and not added', async ({ page }) => {
    const input = page.getByLabel('New todo input')
    await input.fill('   ')
    await input.press('Enter')

    await expect(page.getByText('No tasks yet')).toBeVisible()

    await captureScreenshot(page, '09-whitespace-input')
  })

  // ── Screenshots for key screens ───────────────────────────────────────────
  test('screenshots: light mode with mixed todos', async ({ page }) => {
    const input = page.getByLabel('New todo input')
    await input.fill('Buy groceries')
    await input.press('Enter')
    await input.fill('Write report')
    await input.press('Enter')
    await input.fill('Call dentist')
    await input.press('Enter')
    await input.fill('Fix the bug')
    await input.press('Enter')

    // Complete a couple
    const checkboxes = page.getByRole('button', { name: 'Mark as complete' })
    await checkboxes.first().click()
    await checkboxes.nth(1).click()

    await captureScreenshot(page, 'screen-light-mode')
  })

  test('screenshots: dark mode view', async ({ page }) => {
    // Add todos first
    const input = page.getByLabel('New todo input')
    await input.fill('Dark mode task')
    await input.press('Enter')
    await input.fill('Another task')
    await input.press('Enter')

    // Switch to dark
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()

    await captureScreenshot(page, 'screen-dark-mode')
  })

  test('screenshots: empty state view', async ({ page }) => {
    await captureScreenshot(page, 'screen-empty-state')
  })
})
