import asyncio
import os
import subprocess
import json
import edge_tts

AUDIO_DIR = "demo_video_gen/audio"
os.makedirs(AUDIO_DIR, exist_ok=True)

SCENES = [
    {
        "id": "scene_01_login",
        "title": "Login & Role-Based Access Control",
        "text": "Welcome to the demonstration of the Order-to-Audit food manufacturing system for NIT Tiruchirappalli. On the login screen, Role-Based Access Control is enforced across all five factory roles. Reviewers can use the 1-click instant login options to sign in without entering credentials. We sign in as Salesman to enter field orders."
    },
    {
        "id": "scene_02_salesman_retailer_a",
        "title": "Field Sales Portal & Step 4 Order for Retailer A",
        "text": "In the Field Sales Portal, high-accuracy GPS check-in activates automatically, recording the salesman visit to MySQL. For Benchmark Step 4, we select Retailer A in Chennai. In the product catalog, we select Murukku 200 grams, enter an order quantity of 150 packets at fifty rupees, totaling 7,500 rupees taxable value, and submit the order."
    },
    {
        "id": "scene_03_salesman_distributor_b",
        "title": "Step 6 Order for Distributor B & Offline Sync",
        "text": "Orders can also be captured offline and automatically synced. For Benchmark Step 6, we select Distributor B in Bengaluru, Karnataka, enter 120 packets of Murukku 200 grams for 6,000 rupees, and submit. The order history updates immediately, showing both submitted orders awaiting factory review."
    },
    {
        "id": "scene_04_admin_purchase",
        "title": "Factory Admin Desk - Step 1 Raw Material Purchase",
        "text": "Switching to the Factory Admin billing desk. The safety stock alert highlights cooking oil below its 20-litre reorder threshold. For Benchmark Step 1, we click Record Purchase, entering 60 kilograms of flour at 45 rupees per kilogram from Standard Flour Mills, Trichy. Saving immediately updates the stock ledger and recalculates the weighted-average cost to 43.13 rupees per kilogram."
    },
    {
        "id": "scene_05_admin_verify_shortage",
        "title": "Admin Verification, Shortage Flag & Step 5 Approval",
        "text": "Under Incoming Orders, the admin checks finished goods stock coverage. Retailer A has 150 packets available. For Distributor B's order of 120 packets, the system flags a shortage of 32 packets because factory stock cannot fulfill it. For Step 5, the admin approves Retailer A's order, raising GST tax invoice INV/2026-27/0001 with 2.5% CGST and SGST totaling 7,875 rupees."
    },
    {
        "id": "scene_06_einvoice_dispatch",
        "title": "Government e-Invoice, e-Way Bill & Physical Dispatch",
        "text": "Opening the tax invoice displays the NIC government e-invoice box, generating a 64-character SHA-256 IRN hash, 12-digit e-way bill, and assigned vehicle number with a simulated QR code. The admin records physical dispatch, which decrements finished goods stock from 238 to 88 packets in the stock ledger."
    },
    {
        "id": "scene_07_admin_payment",
        "title": "Step 7 Customer Payment Collection & Ageing",
        "text": "For Benchmark Step 7, the admin records a payment of 4,000 rupees from Retailer A via bank transfer. Saving rebalances customer receivables, reducing Retailer A's outstanding balance from 7,875 rupees to 3,875 rupees with full audit trail traceability."
    },
    {
        "id": "scene_08_production_planning",
        "title": "Production Floor - Tamil UI & Order-Driven Planning",
        "text": "On the Production Floor terminal, workers can toggle the interface to Tamil. The Order-Driven Planning engine detects the 32-packet shortage from Distributor B and recommends making two batches. Clicking Auto-Load Recipe scales the standard recipe ingredients and target output."
    },
    {
        "id": "scene_09_production_run",
        "title": "Production Run Execution, Variances & Costing",
        "text": "For Benchmark Step 2, standard flour of 40 kg and cooking oil of 10.5 litres are issued, triggering a plus 5% variance flag exceeding the 3% tolerance. For Step 3, output is recorded as 188 good packets, triggering a minus 6% yield variance flag, with 6 damaged pouches and 9 cartons. For Step 8, labour of 1,200 rupees and power of 600 rupees are added. Saving calculates the total run cost at 6,065 rupees, giving a unit cost of 31.54 rupees per packet and an 18.46 rupee gross margin."
    },
    {
        "id": "scene_10_auditor_reports",
        "title": "Auditor Reports - Sales, GSTR-1, Stock Ledger & Tally Export",
        "text": "In the Auditor workspace for Step 9, we inspect the Sales Register, GSTR-1 outward supplies summary, and the Stock Summary confirming closing balances of 120 kg flour, 19.5 litres oil, 306 pouches, and 88 finished packets. We review the variance report, customer ageing, and export complete voucher XML for Tally ERP import."
    },
    {
        "id": "scene_11_executive_cockpit",
        "title": "Owner Cockpit - Top-to-Bottom Charts Walkthrough",
        "text": "On the Owner Dashboard, we walk through each chart from top to bottom: Channel Performance across field sales and distributors, the 180-degree Revenue Gauge tracking our 82,400 rupee goal, Category contribution, AI Assistant insights, and the Batch Costing Donut chart breakdown. All eleven benchmark checks pass with 100% precision."
    }
]

def get_audio_duration(file_path):
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        file_path
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(res.stdout.strip())

def format_timestamp(seconds):
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int(round((seconds - int(seconds)) * 1000))
    if millis >= 1000:
        millis = 999
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

async def generate_all_tts():
    voice = "en-GB-RyanNeural"
    timing_data = []
    current_time = 0.0
    srt_entries = []
    srt_index = 1

    print("Generating streamlined Ryan TTS voice clips (<5 min total)...")
    concat_list_path = "demo_video_gen/concat_audio_list.txt"
    concat_lines = []

    for i, scene in enumerate(SCENES):
        audio_file = os.path.join(AUDIO_DIR, f"{scene['id']}.mp3")
        comm = edge_tts.Communicate(scene["text"], voice, rate="+4%")
        await comm.save(audio_file)
        
        duration = get_audio_duration(audio_file)
        start_time = current_time
        end_time = current_time + duration
        
        timing_data.append({
            "id": scene["id"],
            "title": scene["title"],
            "audio_file": audio_file,
            "duration": duration,
            "start_time": start_time,
            "end_time": end_time,
            "text": scene["text"]
        })
        
        # Split text into short, natural phrases (approx 6-8 words per line) like YouTube captions
        words = scene["text"].split()
        chunk_size = 7
        chunks = [" ".join(words[j:j+chunk_size]) for j in range(0, len(words), chunk_size)]
        chunk_duration = duration / len(chunks)
        
        for c_idx, chunk in enumerate(chunks):
            c_start = start_time + (c_idx * chunk_duration)
            c_end = c_start + chunk_duration
            srt_entries.append(f"{srt_index}\n{format_timestamp(c_start)} --> {format_timestamp(c_end)}\n{chunk}\n")
            srt_index += 1

        concat_lines.append(f"file '{os.path.abspath(audio_file).replace('\\', '/')}'")
        current_time = end_time
        print(f"[{i+1}/{len(SCENES)}] {scene['id']}: {duration:.2f}s")

    with open("demo_video_gen/scene_timings.json", "w") as f:
        json.dump(timing_data, f, indent=2)

    with open("demo_video_gen/subtitles.srt", "w", encoding="utf-8") as f:
        f.write("\n".join(srt_entries))

    with open(concat_list_path, "w", encoding="utf-8") as f:
        f.write("\n".join(concat_lines))

    # Concatenate all audio files into master audio
    master_audio = "demo_video_gen/master_audio.mp3"
    concat_cmd = [
        "ffmpeg", "-y", "-f", "concat", "-safe", "0",
        "-i", concat_list_path,
        "-c", "copy",
        master_audio
    ]
    subprocess.run(concat_cmd, check=True)
    master_duration = get_audio_duration(master_audio)
    print(f"\nMaster Audio concatenated successfully: {master_duration:.2f} seconds ({master_duration/60:.2f} minutes)")

if __name__ == "__main__":
    asyncio.run(generate_all_tts())
