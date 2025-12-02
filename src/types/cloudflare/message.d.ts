interface R2EventBody {
  account: string
  bucket: string
  eventTime: string
  action: string
  object: {
    key: string
    eTag: string
    size: number
  }
}
