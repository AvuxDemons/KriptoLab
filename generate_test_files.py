import os

lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. "
sizes = {
    "100kb.txt": 100 * 1024,
    "1mb.txt": 1 * 1024 * 1024,
    "3mb.txt": 3 * 1024 * 1024
}

output_dir = "test_files"
if not os.path.exists(output_dir):
    os.makedirs(output_dir)

for filename, size in sizes.items():
    file_path = os.path.join(output_dir, filename)
    with open(file_path, "w") as f:
        while f.tell() < size:
            f.write(lorem)
        f.truncate(size)
    print(f"Generated {filename} ({os.path.getsize(file_path)} bytes)")
