> 本文译自 ViMax 仓库的 `docs/models.md`（HKUDS/ViMax，MIT 许可）。原文：https://github.com/HKUDS/ViMax

# 模型配置

[简体中文](models.zh-CN.md) · [快速开始](../readme.md#quick-start)

Agent、TUI 和 Web UI 都会从工作区读取 `configs/agent.local.yaml`。在该目录下运行 `vimax init` 即可生成；如果是从源码运行，也可以直接复制[配置模板](../configs/agent.example.yaml)。修改设置后需要重启 Agent 或 Web UI。

## 配置工作区

下面的示例用 Yunwu 负责规划与关键帧，用 OpenRouter 负责视频。H3 Max 需要包含其适配器的 ViMax 版本；如果你安装的是 PyPI 上的 v1.2.0，请改用 GitHub 源码版本。

```yaml
llm:
  model_provider: openai
  model: gpt-5.5
  base_url: https://yunwu.ai/v1

image:
  model: gemini-3.1-flash-image-preview
  base_url: https://yunwu.ai

video:
  model: minimax/hailuo-3-max
  base_url: https://openrouter.ai/api/v1

image_selection:
  num_candidates: 2
```

把 `VIMAX_LLM_API_KEY` 和 `VIMAX_IMAGE_API_KEY` 设置为你的 Yunwu 密钥，把 `VIMAX_VIDEO_API_KEY` 设置为你的 OpenRouter 密钥。也可以在私有 YAML 文件的各个小节中填写 `api_key`。环境变量优先级更高：混用多家服务商时，请显式设置这三个密钥，避免某次媒体请求误用了另一家服务商的密钥。

对话模型负责规划，以及在生成多张关键帧时做视觉挑选。做挑选需要使用支持视觉的对话模型。把 `image_selection.num_candidates` 设为 `1` 可跳过挑选，默认值是 `2`。也可以用 `VIMAX_IMAGE_NUM_CANDIDATES` 覆盖该设置。

## 更换图像或视频模型

修改对应小节中的 `model` 和 `base_url`，并使用该服务的密钥。Agent 会根据 URL 自动选择相应的媒体适配器。

| 小节 | 模型 | 模型 ID | Base URL |
| --- | --- | --- | --- |
| `image` | GPT Image 2 | `openai/gpt-image-2` | `https://openrouter.ai/api/v1` |
| `image` | Gemini Flash Image | `gemini-3.1-flash-image-preview` | `https://yunwu.ai` |
| `video` | H3 Max | `minimax/hailuo-3-max` | `https://openrouter.ai/api/v1` |
| `video` | Seedance 2.0 Fast | `bytedance/seedance-2.0-fast` | `https://openrouter.ai/api/v1` |
| `video` | Veo 3.1 Lite | `google/veo-3.1-lite` | `https://openrouter.ai/api/v1` |
| `video` | Veo 3.1 Fast | `veo3.1-fast` | `https://yunwu.ai` |

如果只是临时切换，可以在启动 ViMax 之前设置 `VIMAX_IMAGE_MODEL` 和 `VIMAX_IMAGE_BASE_URL`，或者 `VIMAX_VIDEO_MODEL` 和 `VIMAX_VIDEO_BASE_URL`。

### H3 Max 视频选项

[H3 Max](https://openrouter.ai/minimax/hailuo-3-max) 支持纯文本、首帧，或者首帧加尾帧输入，输出无声片段。ViMax 默认生成 8 秒、768p 的视频；时长可在 5 到 15 秒之间选择整数秒，分辨率可选 `480p` 或 `768p`。例如生成一个 5 秒、480p 的片段：

```bash
export VIMAX_OPENROUTER_VIDEO_DURATION=5
export VIMAX_OPENROUTER_VIDEO_RESOLUTION=480p
```

这些变量同样适用于 OpenRouter 上的其他视频模型。切换模型后如需恢复该模型的默认设置，请取消这两个环境变量。

## Novel2Video 与独立流水线

Novel2Video 还需要在[模板](../configs/agent.example.yaml) 中配置 `embedding` 和 `reranker` 两个小节。请使用兼容 OpenAI 的 embedding 接口（`embedding.model_provider: openai`），以及 base URL 能接受 `/rerank` 的 reranker。通过 `VIMAX_EMBEDDING_API_KEY` 和 `VIMAX_RERANKER_API_KEY`，或对应的 YAML 字段提供它们的密钥。

独立入口脚本使用的是 [idea2video.yaml](../configs/idea2video.yaml) 和 [script2video.yaml](../configs/script2video.yaml)，而不是 Agent 的配置文件。请在这两个文件中配置 `chat_model`、`image_generator` 和 `video_generator` 条目。
