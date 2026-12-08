window.GRAVIS_DATA = {
  comparison: {
    models: [
      { id: 'gravis', name: 'Gravis-Video' },
      { id: 'kling', name: 'Kling 3.0' },
      { id: 'seedance', name: 'Seedance 2.5' },
      { id: 'wan3', name: 'Wan3.0' },
      { id: 'wan5b', name: 'Wan2.2-TI2V-5B' },
      { id: 'wana14b', name: 'Wan2.2-A14B' },
      { id: 'cosmos3', name: 'Cosmos3' },
      { id: 'cosmos25', name: 'Cosmos-Predict2.5-2B' },
      { id: 'hunyuan', name: 'HunyuanVideo-1.5' }
    ],
    cases: {
      s1: { title: 'Headphone grasping', horizon: 3.0 },
      s2: { title: 'Bimanual knife manipulation', horizon: 4.3 }
    }
  },
  demos: {
    direct: {
      "context": "Direct deployment of the pretrained Gravis-WAM without task-specific post-training.",
      "model": "PRETRAINED GRAVIS-WAM",
      "type": "Real-world execution",
      "speed": 4,
      "groups": [
        {
          "id": "tabletop",
          "title": "Tabletop Organization"
        },
        {
          "id": "handover",
          "title": "Handover"
        },
        {
          "id": "pick-place",
          "title": "Pick-and-Place"
        },
        {
          "id": "headphones",
          "title": "Headphone Hanging"
        },
        {
          "id": "drawer",
          "title": "Drawer Manipulation"
        }
      ],
      "items": [
        {
          "id": "direct-tabletop-black-left",
          "group": "tabletop",
          "title": "Black object to the left bin",
          "instruction": "Put the black object in the left bin using the left arm."
        },
        {
          "id": "direct-tabletop-black-center",
          "group": "tabletop",
          "title": "Black object to the center plate",
          "instruction": "Put the black object on the blue plate in the center using the left arm."
        },
        {
          "id": "direct-tabletop-charger-left",
          "group": "tabletop",
          "title": "White charger to the left bin",
          "instruction": "Put the white charger in the left bin using the left arm."
        },
        {
          "id": "direct-tabletop-charger-right-a",
          "group": "tabletop",
          "title": "White charger to the right bin",
          "instruction": "Put the white charger in the right bin using the right arm."
        },
        {
          "id": "direct-tabletop-charger-center",
          "group": "tabletop",
          "title": "White charger to the center plate",
          "instruction": "Put the white charger on the blue plate in the center using the right arm."
        },
        {
          "id": "direct-tabletop-duck-center",
          "group": "tabletop",
          "title": "Purple duck to the center plate",
          "instruction": "Put the purple duck on the blue plate in the center using the right arm."
        },
        {
          "id": "direct-handover-water",
          "group": "handover",
          "title": "Water bottle: right to left",
          "instruction": "Pass the water bottle from the right hand to the left hand."
        },
        {
          "id": "direct-handover-black",
          "group": "handover",
          "title": "Black object: right to left",
          "instruction": "Pass the black object from the right hand to the left hand."
        },
        {
          "id": "direct-handover-toy",
          "group": "handover",
          "title": "Toy: left to right",
          "instruction": "Pass the toy from the left hand to the right hand."
        },
        {
          "id": "direct-pick-place-star",
          "group": "pick-place",
          "title": "Yellow star to the tray",
          "instruction": "Place the yellow star on the tray using the left arm."
        },
        {
          "id": "direct-pick-place-marker",
          "group": "pick-place",
          "title": "Marker to the tray",
          "instruction": "Place the marker on the tray using the right arm."
        },
        {
          "id": "direct-pick-place-water",
          "group": "pick-place",
          "title": "Water bottle to the tray",
          "instruction": "Place the water bottle on the tray using the right arm."
        },
        {
          "id": "direct-headphones-left",
          "group": "headphones",
          "title": "Headphones on the stand · left arm",
          "instruction": "Hang the headphones on the stand using the left hand."
        },
        {
          "id": "headphones",
          "group": "headphones",
          "title": "Headphones on the stand · right arm",
          "instruction": "Hang the headphones on the stand using the right hand."
        },
        {
          "id": "direct-drawer-top",
          "group": "drawer",
          "title": "Top drawer",
          "instruction": "Using the left arm, open the top drawer, put the black object inside, and close the drawer.",
          "instructions": [
            "Open the top drawer using the left arm.",
            "Put the black object in the top drawer using the left arm.",
            "Close the top drawer using the left arm."
          ]
        },
        {
          "id": "direct-drawer-middle",
          "group": "drawer",
          "title": "Middle drawer",
          "instruction": "Using the left arm, open the middle drawer, put the yellow star inside, and close the drawer.",
          "instructions": [
            "Open the middle drawer using the left arm.",
            "Put the yellow star in the middle drawer using the left arm.",
            "Close the middle drawer using the left arm."
          ]
        },
        {
          "id": "direct-drawer-bottom",
          "group": "drawer",
          "title": "Bottom drawer",
          "instruction": "Using the left arm, open the bottom drawer, put the black object inside, and close the drawer.",
          "instructions": [
            "Open the bottom drawer using the left arm.",
            "Put the black object in the bottom drawer using the left arm.",
            "Close the bottom drawer using the left arm."
          ]
        }
      ]
    },
    adaptation: {
      context: 'A single policy is jointly post-trained on all three tasks.',
      model: 'JOINTLY POST-TRAINED GRAVIS-WAM', type: 'Real-world execution', speed: 4,
      items: [
        { id: 'chopsticks', title: 'Chopstick Stowing', instruction: 'Place the chopsticks from the table into the metal holder.' },
        { id: 'scale', title: 'Scale Hanging', instruction: 'Hang the digital scale on the storage rack hook.' },
        { id: 'cups', title: 'Cup Hanging', instruction: 'Hang the cup on the wooden mug rack.' }
      ]
    }
  },
  results: {
    mixed: {
      title: 'RoboTwin: Clean+Random training', description: '50 Clean + 500 Random demonstrations per task. Evaluated on 50 tasks with 50 trials per condition.',
      columns: ['Clean ↑','Random ↑','Mean ↑'],
      rows: [['Gravis-WAM',94.60,93.84,94.22],['ABot-M0.5',94,94.2,94.1],['Qwen-RobotManip',93.7,94,93.85],['LingBot-VA 2.0',93.8,93.4,93.6],['Fast-WAM',91.88,91.78,91.83],['Motus',88.66,87.02,87.84]],
      number: '94.22', unit: '%', heading: 'Consistent across conditions.', insight: 'Strong performance in both clean and randomized scenes, with the highest mean among the compared methods.'
    },
    clean: {
      title: 'RoboTwin: Clean-only training', description: '50 Clean demonstrations per task. Clean2Random evaluates randomized conditions absent from downstream training.',
      columns: ['C2C ↑','C2R ↑','Mean ↑'],
      rows: [['Gravis-WAM',87.08,63.40,75.24],['PrismWAM',87.98,53.16,70.57],['OpenWAM-α',89.4,48.7,69.05],['GigaBrain-0.7',66.8,67.92,67.36],['π0.5',70.66,46,58.33],['X-WAM',69.98,25.84,47.91],['Xiaomi Robotics-0',62.86,18.22,40.54],['Fast-WAM',77.76,1.92,39.84],['StarVLA',46.52,3.16,24.84]],
      number: '75.24', unit: '%', heading: 'Strong overall transfer.', insight: 'Gravis-WAM achieves the highest mean success across clean and randomized environments among the compared methods.'
    },
    ebench: {
      title: 'EBench: 26 manipulation tasks', description: 'Long-horizon, dexterous, and mobile manipulation. Gravis-WAM extends native multi-view modeling to four cameras.',
      columns: ['SR (%) ↑','Score ↑'],
      rows: [['Gravis-WAM',62.5,76.1],['PICA-WAM',61.4,74.9],['OpenWAM-α',55.3,70],['InternW0-Δ',49.2,66],['GPT-6-Astra-ICL',46.7,65.4],['Qwen-RobotManip',45.6,60.8],['π0.5',41.4,54.4],['GigaBrain-0.7',33.3,46]],
      number: '62.5', unit: '%', heading: 'Across views and skills.', insight: 'Gravis-WAM leads both success rate and stage-completion score among the compared methods.'
    },
    direct: {
      title: 'Direct deployment after embodied pretraining', description: 'Gravis-WAM is deployed directly. Each baseline retains its own pretrained foundation and is further trained on the same 1,000-hour S1 corpus included in Gravis pretraining.',
      columns: ['Tabletop ↑','Handover ↑','PP ↑','Headphones ↑','Overall ↑'],
      rows: [['Gravis-WAM',91.67,75,80,75,80.42],['VPP 2.0',72.22,66.67,85,75,74.72],['π0.5',58.33,79.17,90,70,74.38],['LingBot-VLA 2.0',83.33,58.33,95,60,74.17],['Motus',75,79.17,85,55,73.54],['Xiaomi-Robotics-1',75,37.5,100,35,61.88],['OpenWAM',66.67,70.83,65,25,56.88],['GR00T N1.7',19.44,45.83,75,5,36.32]],
      number: '80.42', unit: '%', heading: 'Pretrain, then deploy.', insight: 'No task-specific adaptation. The first three tasks are absent from the full Gravis-WAM pretraining mixture; they require instruction-guided selection among distractors.'
    },
    adaptation: {
      title: 'Three-task joint post-training', description: 'One policy per model is jointly trained on the same 310 demonstrations and evaluated over 20 trials per task.',
      columns: ['Chopsticks ↑','Scale ↑','Cups ↑','Mean SR ↑','Mean PSR ↑'],
      rows: [['Gravis-WAM',80,70,55,68.33,86],['Xiaomi-Robotics-1',50,55,40,48.33,71.33],['π0.5',55,45,15,38.33,64.67],['OpenWAM',0,40,45,28.33,51],['LingBot-VLA 2.0',40,0,10,16.67,54.67]],
      number: '+20.0', unit: ' pts', heading: 'One policy. Three skills.', insight: 'Gravis-WAM leads full-task success on all three tasks. Its mean SR exceeds the strongest compared baseline by 20.0 percentage points.'
    }
  },
  videoMetrics: {
    EC: { title: 'Embodiment consistency', rows: [['Gravis-Video',3.5401],['Seedance 2.5',3.4822],['Wan3.0',3.4317],['Kling 3.0',3.3634],['Cosmos3',3.1724],['Wan2.2-A14B',3.1318],['HunyuanVideo-1.5',3.096],['Cosmos-Predict2.5-2B',2.9326],['Wan2.2-TI2V-5B',2.6058]] },
    PC: { title: 'Physical consistency', rows: [['Seedance 2.5',3.4065],['Kling 3.0',3.2551],['Wan3.0',3.2354],['Gravis-Video',3.2088],['Cosmos3',3.0252],['Wan2.2-A14B',3.0151],['HunyuanVideo-1.5',2.9637],['Cosmos-Predict2.5-2B',2.7691],['Wan2.2-TI2V-5B',2.4371]] },
    VQ: { title: 'Visual quality', rows: [['Seedance 2.5',3.5082],['Wan3.0',3.469],['Kling 3.0',3.4341],['Gravis-Video',3.3501],['Cosmos3',3.3155],['HunyuanVideo-1.5',3.2843],['Wan2.2-A14B',3.2475],['Cosmos-Predict2.5-2B',3.1015],['Wan2.2-TI2V-5B',2.6561]] }
  }
};
