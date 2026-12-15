declare namespace libnode {
  function startHost(options: string): Promise<string>
  function stopHost(): Promise<void>
  function runProbe(options: string): Promise<string>
  function nodeVersion(): string
}

export default libnode
