declare namespace libnode {
  function startHost(options: string): Promise<string>
  function stopHost(): Promise<void>
  function nodeVersion(): string
}

export default libnode
