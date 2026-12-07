export type SortingStep = {
  type: 'compare' | 'swap' | 'sorted' | 'complete'
  indices: number[]
}

export function* bubbleSort(input: readonly number[]): Generator<SortingStep> {
  const values = [...input]
  let boundary = values.length - 1

  while (boundary > 0) {
    let lastSwap = 0

    for (let index = 0; index < boundary; index += 1) {
      yield { type: 'compare', indices: [index, index + 1] }

      if (values[index] > values[index + 1]) {
        ;[values[index], values[index + 1]] = [values[index + 1], values[index]]
        yield { type: 'swap', indices: [index, index + 1] }
        lastSwap = index
      }
    }

    yield { type: 'sorted', indices: [boundary] }
    boundary = lastSwap
  }

  if (values.length > 0) {
    yield { type: 'sorted', indices: [0] }
  }
  yield { type: 'complete', indices: [] }
}
