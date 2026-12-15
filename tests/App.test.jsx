import { fireEvent, render, screen, within } from '@testing-library/react'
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
    const onManualSaplingsChange = vi.fn()
    const onAddManualSaplings = vi.fn((e) => e.preventDefault())

    render(
      <>
        <CheckInForm
          name="Sneha"
          onNameChange={onNameChange}
          onCheckIn={onCheckIn}
          feedback={{ type: 'success', text: 'Ready' }}
        />
        <VolunteerList volunteers={[{ id: 'v-1', name: 'Sneha' }]} />
        <SaplingCounter
          count={8}
          onAddTwo={onAddTwo}
          manualSaplings="5"
          onManualSaplingsChange={onManualSaplingsChange}
          onAddManualSaplings={onAddManualSaplings}
          counterFeedback={{ type: 'success', text: 'Added 5 saplings' }}
        />
      </>
    )

    expect(screen.getByLabelText(/volunteer name/i)).toHaveValue('Sneha')
    expect(screen.getByText('Sneha')).toBeInTheDocument()
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('8')
    expect(screen.getByLabelText(/manual sapling entry/i)).toHaveValue(5)

    await user.type(screen.getByLabelText(/volunteer name/i), '!')
    expect(onNameChange).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /check in/i }))
    expect(onCheckIn).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /\+2 saplings/i }))
    expect(onAddTwo).toHaveBeenCalledTimes(1)

    await user.type(screen.getByLabelText(/manual sapling entry/i), '0')
    expect(onManualSaplingsChange).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /add saplings/i }))
    expect(onAddManualSaplings).toHaveBeenCalledTimes(1)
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

  it('TEST 16: entering 10 manually updates total to 10', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/manual sapling entry/i), '10')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(screen.getByTestId('sapling-total')).toHaveTextContent('10')
  })

  it('TEST 17: clicking +2 and then manually adding 15 updates total to 17', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /\+2 saplings/i }))
    await user.type(screen.getByLabelText(/manual sapling entry/i), '15')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(screen.getByTestId('sapling-total')).toHaveTextContent('17')
  })

  it('TEST 18: manually adding 10 and then clicking +2 updates total to 12', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/manual sapling entry/i), '10')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))
    await user.click(screen.getByRole('button', { name: /\+2 saplings/i }))

    expect(screen.getByTestId('sapling-total')).toHaveTextContent('12')
  })

  it('TEST 19: submitting zero is rejected and leaves total unchanged', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/manual sapling entry/i), '0')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/greater than zero/i)
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('0')
  })

  it('TEST 20: submitting a negative number is rejected and leaves total unchanged', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/manual sapling entry/i), '-5')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/greater than zero/i)
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('0')
  })

  it('TEST 21: submitting a decimal number is rejected and leaves total unchanged', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/manual sapling entry/i), '2.5')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/decimals and non-numeric text are not allowed/i)
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('0')
  })

  it('TEST 22: submitting an empty manual sapling value is rejected', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/please enter the number of saplings/i)
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('0')
  })

  it('TEST 23: entering a valid number clears manual input and updates total', async () => {
    const user = userEvent.setup()
    render(<App />)

    const manualInput = screen.getByLabelText(/manual sapling entry/i)
    await user.type(manualInput, '15')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(manualInput).toHaveValue(null)
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('15')
    expect(screen.getByRole('status')).toHaveTextContent(/added 15 saplings to the total/i)
  })

  it('TEST 24: rejects all-uppercase case-insensitive duplicate RAHUL', async () => {
    const user = userEvent.setup()
    render(<App />)

    const input = screen.getByLabelText(/volunteer name/i)
    const submitBtn = screen.getByRole('button', { name: /check in/i })

    await user.type(input, 'Rahul')
    await user.click(submitBtn)

    await user.type(input, 'RAHUL')
    await user.click(submitBtn)

    expect(screen.getByRole('alert')).toHaveTextContent(/already registered/i)
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1)
  })

  it('TEST 25: rejects invalid non-numeric text and scientific notation in manual sapling entry', async () => {
    const user = userEvent.setup()
    render(<App />)

    const manualInput = screen.getByLabelText(/manual sapling entry/i)
    fireEvent.change(manualInput, { target: { value: '1e2' } })
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/valid positive whole number/i)
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('0')
  })

  it('TEST 26: invalid manual input does not change an existing non-zero count', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /\+2 saplings/i }))
    await user.click(screen.getByRole('button', { name: /\+2 saplings/i }))
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('4')

    await user.type(screen.getByLabelText(/manual sapling entry/i), '-5')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('4')
  })

  it('TEST 27: manual entry and +2 quick increment share and update one parent count state (8 + 15 + 2 = 25)', async () => {
    const user = userEvent.setup()
    render(<App />)

    const addTwoBtn = screen.getByRole('button', { name: /\+2 saplings/i })
    for (let i = 0; i < 4; i += 1) {
      await user.click(addTwoBtn)
    }
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('8')

    await user.type(screen.getByLabelText(/manual sapling entry/i), '15')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('23')

    await user.click(addTwoBtn)
    expect(screen.getByTestId('sapling-total')).toHaveTextContent('25')
  })

  it('TEST 28: emits zero unexpected console errors during full interaction flow', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/volunteer name/i), 'Rahul')
    await user.click(screen.getByRole('button', { name: /check in/i }))
    await user.click(screen.getByRole('button', { name: /\+2 saplings/i }))
    await user.type(screen.getByLabelText(/manual sapling entry/i), '10')
    await user.click(screen.getByRole('button', { name: /add saplings/i }))

    expect(errorSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })

  it('TEST 29: validation and success messages use accessible alert and status roles', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /check in/i }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/volunteer name/i), 'Amit')
    await user.click(screen.getByRole('button', { name: /check in/i }))
    expect(screen.getByRole('status')).toHaveTextContent(/amit checked in successfully/i)
  })
})
