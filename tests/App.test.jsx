import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import CheckInForm from '../src/components/CheckInForm'
import VolunteerList from '../src/components/VolunteerList'
import SaplingCounter from '../src/components/SaplingCounter'

describe('StateBug – Plantation-Drive Check-In Panel', () => {
  it('TEST 1: loads with sapling counter initialized to zero and empty volunteer list', () => {
    render(<App />)

    expect(screen.getByTestId('sapling-total')).toHaveTextContent('0')
    expect(
      screen.getByText(/no volunteers checked in yet/i)
    ).toBeInTheDocument()
  })

  it('TEST 2: clicking +2 Saplings once increases counter to 2', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /\+2 saplings/i }))
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('2')
  })

  it('TEST 3: clicking +2 Saplings twice increases counter to 4', async () => {
    const user = userEvent.setup()
    render(<App />)

    const addButton = screen.getByRole('button', { name: /\+2 saplings/i })
    await user.click(addButton)
    await user.click(addButton)

    expect(screen.getByTestId('sapling-total')).toHaveTextContent('4')
  })

  it('TEST 4: registering Rahul displays Rahul immediately', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/volunteer name/i), 'Rahul')
    await user.click(screen.getByRole('button', { name: /check in/i }))

    const list = screen.getByRole('list')
    expect(within(list).getByText('Rahul')).toBeInTheDocument()
  })

  it('TEST 5: registering Amit after Rahul keeps both names visible', async () => {
    const user = userEvent.setup()
    render(<App />)

    const input = screen.getByLabelText(/volunteer name/i)
    const submitBtn = screen.getByRole('button', { name: /check in/i })

    await user.type(input, 'Rahul')
    await user.click(submitBtn)
    await user.type(input, 'Amit')
    await user.click(submitBtn)

    const list = screen.getByRole('list')
    expect(within(list).getByText('Rahul')).toBeInTheDocument()
    expect(within(list).getByText('Amit')).toBeInTheDocument()
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
  })

  it('TEST 6: submitting empty input adds no volunteer and shows validation error', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /check in/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/please enter a volunteer name/i)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('TEST 7: submitting whitespace-only input adds no volunteer and shows validation error', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/volunteer name/i), '    ')
    await user.click(screen.getByRole('button', { name: /check in/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/please enter a volunteer name/i)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('TEST 8: registering Rahul twice rejects the duplicate', async () => {
    const user = userEvent.setup()
    render(<App />)

    const input = screen.getByLabelText(/volunteer name/i)
    const submitBtn = screen.getByRole('button', { name: /check in/i })

    await user.type(input, 'Rahul')
    await user.click(submitBtn)

    await user.type(input, 'Rahul')
    await user.click(submitBtn)

    expect(screen.getByRole('alert')).toHaveTextContent(/already registered/i)
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1)
  })

  it('TEST 9: registering Rahul and then rahul rejects the case-insensitive duplicate', async () => {
    const user = userEvent.setup()
    render(<App />)

    const input = screen.getByLabelText(/volunteer name/i)
    const submitBtn = screen.getByRole('button', { name: /check in/i })

    await user.type(input, 'Rahul')
    await user.click(submitBtn)

    await user.type(input, 'rahul')
    await user.click(submitBtn)

    expect(screen.getByRole('alert')).toHaveTextContent(/already registered/i)
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1)
  })

  it('TEST 10: registering a valid name trims surrounding spaces and clears the input', async () => {
    const user = userEvent.setup()
    render(<App />)

    const input = screen.getByLabelText(/volunteer name/i)
    await user.type(input, '  Priya  ')
    await user.click(screen.getByRole('button', { name: /check in/i }))

    expect(input).toHaveValue('')
    expect(within(screen.getByRole('list')).getByText('Priya')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/priya checked in successfully/i)
  })

  it('TEST 11: submitting a duplicate name leaves existing list unchanged and preserves input', async () => {
    const user = userEvent.setup()
    render(<App />)

    const input = screen.getByLabelText(/volunteer name/i)
    const submitBtn = screen.getByRole('button', { name: /check in/i })

    await user.type(input, 'Rahul')
    await user.click(submitBtn)

    await user.type(input, 'Rahul')
    await user.click(submitBtn)

    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1)
    expect(input).toHaveValue('Rahul')
  })

  it('TEST 12: multiple rapid counter clicks each add exactly two', async () => {
    const user = userEvent.setup()
    render(<App />)

    const addButton = screen.getByRole('button', { name: /\+2 saplings/i })
    for (let i = 0; i < 6; i += 1) {
      await user.click(addButton)
    }

    expect(screen.getByTestId('sapling-total')).toHaveTextContent('12')
  })

  it('TEST 13: child components receive props and invoke callbacks correctly', async () => {
    const user = userEvent.setup()
    const onNameChange = vi.fn()
    const onCheckIn = vi.fn((e) => e.preventDefault())
    const onAddTwo = vi.fn()

    render(
      <>
        <CheckInForm
          name="Sneha"
          onNameChange={onNameChange}
          onCheckIn={onCheckIn}
          feedback={{ type: 'success', text: 'Ready' }}
        />
        <VolunteerList volunteers={[{ id: 'v-1', name: 'Sneha' }]} />
        <SaplingCounter count={8} onAddTwo={onAddTwo} />
      </>
    )

    expect(screen.getByLabelText(/volunteer name/i)).toHaveValue('Sneha')
    expect(screen.getByText('Sneha')).toBeInTheDocument()
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('8')

    await user.type(screen.getByLabelText(/volunteer name/i), '!')
    expect(onNameChange).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /check in/i }))
    expect(onCheckIn).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /\+2 saplings/i }))
    expect(onAddTwo).toHaveBeenCalledTimes(1)
  })

  it('TEST 14: application renders stably without an infinite re-render loop', () => {
    let renderCount = 0
    function TrackedApp() {
      renderCount += 1
      return <App />
    }

    render(<TrackedApp />)
    expect(renderCount).toBe(1)
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('0')
  })

  it('TEST 15: rendering volunteer list emits zero missing-key warnings', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<App />)

    const input = screen.getByLabelText(/volunteer name/i)
    const submitBtn = screen.getByRole('button', { name: /check in/i })

    await user.type(input, 'Rahul')
    await user.click(submitBtn)
    await user.type(input, 'Amit')
    await user.click(submitBtn)

    const keyWarnings = errorSpy.mock.calls.filter((call) =>
      String(call[0]).toLowerCase().includes('key')
    )
    expect(keyWarnings).toHaveLength(0)
    errorSpy.mockRestore()
  })
})
