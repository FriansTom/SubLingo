# 隐私政策 / Privacy Policy

SubLingo 是纯本地运行的浏览器扩展，**没有后端服务器，也没有任何统计、埋点或遥测代码**。

## 我们收集什么 / What we collect

**不收集任何用户数据。** No user data is collected. Specifically:

- 不收集姓名、邮箱、账号、位置、设备标识等个人身份信息；
- 不记录浏览历史、访问过的网址、观看记录或字幕历史；
- 不上传音视频、页面截图或页面正文。

No names, emails, account identifiers, location, browsing history, watch history, audio, video or page content is uploaded or stored on any server.

## 扩展在本机做什么 / On-device processing

- 通过浏览器的标签页音频捕获接口取得当前视频的音频，送入本机运行的 Whisper 量化模型（transformers.js / WebAssembly）做语音识别。音频只存在于内存中，不写磁盘、不上传。
- 读取当前视频页的字幕节点，用于显示、接管或复用站内已有译文；这些内容只在本机页面内处理。
- 把识别出的字幕文本渲染成中英双语浮层。
- 用 `chrome.storage` 保存本机设置（源/目标语言、字幕外观、界面语言）以及用户自行填写的可选翻译 API 密钥。设置只留在本机浏览器，不回传开发者。

Audio captured from the active tab is transcribed locally and never leaves the device. Read caption text is processed inside the page only. Preferences and optional API keys are stored in `chrome.storage` on your machine.

## 网络请求（仅在你主动启用时）/ Network requests

- 首次使用本地语音识别时，模型权重文件会从 Hugging Face Hub（或镜像 `hf-mirror.com`）下载并缓存在浏览器里。这是**数据文件，不是远程代码**；扩展的全部 JS / WASM 代码都随扩展包一起分发，不从外部加载。
- 翻译默认优先使用浏览器内置 Translator（完全离线）。内置不可用时依次尝试 Azure Translator / DeepL / Google 公共端点。**只有你在设置里填写了自己的 API 密钥，Azure 或 DeepL 才会启用**；此时仅把当前这一句字幕文本连同你的密钥直接发往对应服务。Google 公共端点无需密钥，同样只发送当前字幕文本。
- 除上述外，扩展不向任何服务器发送数据。

Model weights are downloaded once from Hugging Face Hub (or a mirror) and cached. All executable JS/WASM ships inside the extension package — no remote code. Translation requests contain only the current caption line and go directly to the service you chose; optional Azure/DeepL tiers are used only when you supply your own key.

## 第三方 / Third parties

我们不出售、不共享、不转让任何数据。可选翻译服务受其各自隐私政策约束，且仅在你自行配置后才会被使用。
We do not sell, share or transfer any data. Optional translation services are governed by their own privacy policies and are used only if you configure them.

## 联系方式 / Contact

<https://github.com/FriansTom/SubLingo/issues>
