const createOption = require('../util/option.js')
module.exports = async (query, request) => {
  const data = {
    key: query.key,
    type: 3,
  }
  try {
    let result = await request(
      `/api/login/qrcode/client/login`,
      data,
      createOption(query),
    )
    result = {
      status: 200,
      body: {
        ...result.body,
        cookie: result.cookie.join(';'),
      },
      cookie: result.cookie,
    }
    return result
  } catch (error) {
    // request() rejects with { status, body, cookie }: surface the real
    // upstream error (e.g. code -462 "请完成验证操作") instead of masking
    // it. Previously this referenced `result` (scoped inside try), which
    // threw ReferenceError and server.js turned it into a bare 404.
    const body =
      error && error.body && typeof error.body === 'object'
        ? error.body
        : {
            code: (error && error.status) || 500,
            message: (error && error.message) || '请求失败',
          }
    return {
      status: 200,
      body,
      cookie: (error && error.cookie) || [],
    }
  }
}
