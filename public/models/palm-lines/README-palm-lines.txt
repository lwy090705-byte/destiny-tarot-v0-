palm-line-reader — browser palm-crease segmentation model (student_fp16.onnx)
=============================================================================
Source : https://github.com/samuelwbarber/palm-line-reader  (branch: main)
License: MIT License, Copyright (c) 2026 Sam Barber
         Full license text: LICENSE-palm-line-reader.txt (same folder)

Files
- student_fp16.onnx   UNet (mit_b0 encoder, 5.55M params) exported to ONNX opset 17
                      Input : float32 [1, 3, 512, 512] NCHW, RGB, ImageNet-normalised
                      Output: float32 [1, 4, 512, 512] logits
                              (0 background, 1 heart line, 2 head line, 3 life line)
                      sha256: e2c9f826676b3aaf0a715f3087fcd4fc0b4dccd8c53de05fd26696a8399f8dd6
- LICENSE-palm-line-reader.txt   MIT license text of the original repository

Runtime
- Executed entirely in the visitor's browser by onnxruntime-web (WebGPU → WASM fallback).
- No photo, crop or coordinate is sent to our server. The model file is a static asset.
- Pre/post-processing constants mirror model_meta.json of the original repository.
