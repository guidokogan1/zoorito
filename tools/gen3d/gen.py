import json
import shutil
import sys
import time
from gradio_client import Client, handle_file
from huggingface_hub import get_token

space, endpoint, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
kwargs = json.loads(sys.argv[4])
for key, value in list(kwargs.items()):
    if isinstance(value, str) and value.endswith(".png"):
        kwargs[key] = handle_file(value)

started = time.time()
client = Client(space, token=get_token())
result = client.predict(api_name=endpoint, **kwargs)
print("seconds", round(time.time() - started))
print(repr(result)[:1500])
outputs = result if isinstance(result, (list, tuple)) else [result]
for index, item in enumerate(outputs):
    path = item.get("value") if isinstance(item, dict) else item
    if isinstance(path, str) and path.split("?")[0].lower().endswith((".glb", ".obj", ".ply")):
        target = out_path if index == 0 else out_path.replace(".glb", f"-extra{index}.glb")
        shutil.copy(path, target)
        print("saved", target)
