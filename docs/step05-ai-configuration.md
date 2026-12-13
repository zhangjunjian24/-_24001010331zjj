# 步骤 05 · AI 配置准备

> 文件：docs/step05-ai-configuration.md  
> 姓名：张钧健　学号：24001010331  
> 时间：2026-12-09  
> 状态：用户已在本机填写密钥；文字代理和真实联调已完成，待本人验收。绘图尚未接入，见 docs/step05-ai-chat.md。

## 已确认信息

用户选择千问 Qwen3.8-Flash，模型标识为 `qwen3.8-flash`，支持 OpenAI 兼容调用。模型输出为文本，当前未选择绘图模型。

[模型页面及 API 示例](https://www.qianwenai.com/models/qwen3.8-flash#api-reference)当前示例 base_url 是：

```text
https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1
```

用户提供的无地域地址 `https://maas.qianwenaiapi.com/compatible-mode/v1` 本次直接 GET 为 404。基础地址 GET 404 本身不能证明聊天 POST 接口不可用，因此只依据模型页面选择带地域的示例地址，不据此断言原地址无效。

[阿里云 OpenAI 兼容文档](https://help.aliyun.com/zh/model-studio/compatibility-of-openai-with-dashscope)另列业务空间专属域名；密钥和接口需要匹配地域。实际以用户创建密钥的平台和其控制台示例为准，不混用不同平台或地域配置。

## 本机填写方式

根目录 .env 已有时只追加缺少字段，不覆盖原有配置；只需将以下密钥字段的空值改为本人在控制台获取的 API Key：

```dotenv
DASHSCOPE_API_KEY=
ZHANG_AI_BASE_URL=https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1
ZHANG_AI_CHAT_MODEL=qwen3.8-flash
ZHANG_AI_IMAGE_MODEL=
```

不要把 API Key 发到聊天、截图、提示词或提交里。.env.example 仅提供空密钥示例。若密钥控制台给出的地域或地址不同，填写控制台对应地址并说明地域，不需要发送密钥值。

## 接下来

1. 用户本机填写 Key，回复“已填好”，或说明密钥所属地域不同。
2. 后端接入 `/api/ai/chat`，课程上下文、输入约束、超时和错误提示在服务端处理。
3. 用少量请求验证真实调用，记录脱敏效果；没有真实成功证据不标完成。
4. 绘图接口暂明确提示尚未配置，保留手绘。选定绘图模型及接口后再接入，步骤 05 的绘图项继续待办，不伪装生成结果。

后续结果：已用本机密钥完成真实文字请求与页面验证，接口 HTTP 200，未输出密钥。绘图仍待服务和模型，步骤 05 整体尚未全部完成；不自动进入步骤 06。具体范围、证据和验收操作见 docs/step05-ai-chat.md。
