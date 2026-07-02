const fs = require('fs');
const path = require('path');

const downloads = [
  { dir: "SyncSpace_Menus",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzBiN2M0YTEwZTY4ZjQ4NDZiNmVhZGZhMzBkNjY5NGIxEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0uhMVL3KHi2kK4fnS-dgLU20r8zKCSskyF_VqXDKO3EylfYiEZpVMv4trtr1aCDOhyTbCkBlb0L2eUlCYEQe_dSYec3Hd15CnvrxHqrbKMfDK1avbweSQbZtiQCK9wSLXlstyLqdL2-0zfbtLRJmXvhfr7K3wq6yi0jc8QECposPBcjy4VERQCDcok9-XQdTocYWA5VMWQf73oHJlmeP2eiwIm5j4t2SLcYEdV5bLpvCRujiGKBqhAYycjs7"
  },
  { dir: "SyncSpace_ProjectsList",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzJjZDkwNjNjM2MxMDRmZTdhMzhkYjlhYzA0MGYxYmZlEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0uiAVmco_s87zrORwhc1esqcJRFgZR4ozaCG7wBfhhKHaiaxz695CcuxyfwOscDzXUJaY7sajjf32isJxgNbwzk5bM4HIXiBRTycvoeUCNUhw_x6GzbYOXeBIS6U8DdSZEOwZwKYVnN684YivKqzREaionishiAi865FNmi9M55c0tB7p2cyakh5EZgKHxIDFeubUzsm5wtN_LVo5R4eV45kzBJI2KzyhqmaqlY3L37ZC3nrLr0G3K8sA7w4"
  },
  { dir: "SyncSpace_Reports",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2ZlZWE4NTY3YzlhZTRmYzBhNDFjZjE0ZjExMmE0MGQ5EgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0uiDgl7QRHIQU2ToKTAU3vVr1e-keNeNYQ4GYwmAHey2EoyixuzRfspf7tZpThGdpaC8Gda9aTiWOdlNHetakJfzmQHNeNaRGRiOrVEwOojvqxUT0EXw-zSozD4AiB_N1It3DNvuppFqt5XHtEn1gn70-2lRG8t5-lFoIa7WL0vbFCWyzF6k30PbUCYvVKuNbNqgm5RVavvL7_a2WsL8BZOpsAoqu71cB2a6_ofm_9KgMHXEBG_ekGYK46jl"
  },
  { dir: "SyncSpace_BoardSettingsv1",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2JkNDY5YTU0NzI5ZjQ5NTM4MmZjOGNjYzliYzNlZTAwEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0ug5kpCGIV_zT5a558r3rVFvGp8coHXqnMOB1Bdwb_vQoScBTOG_4JOzsRKAx8T_pBn1XDlt929VSrbqxcWKxeVcJ99sHC0HZqclRiXGkYkdQ_nSSNli7PvE2bme2vJjwh7KFoZM1GWSLdx5NZuJiUly6Gv9hAGHJyUuU0mHHgXqv4uXmUJkFJrtHFoCiHgge_SYwD276sN_DxV0u1Gj1Ni04ncoQvmY_sBlI0hniRobSJEngTCXBtNo_mbQ"
  },
  { dir: "SyncSpace_Profilev1",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2I5M2I5ZjZmMmRkODRlM2VhZWRjZTdjOWMzMjE3YTQ0EgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0uhXtVRQ0cM9R0jrXvVLst5U3UMuLbYer9oDfgolFepFNKKameki_8ZGSJzWDP83Xy3siph53sGJUkNGed3SmEiu1md1EyJrOXrJ_HCnEhlCNNsqFSQZ0MDilsLcx4-9LgamQfzXcgkGXxq00w2O169Gyz9y4AK3OXsh82LlCuYe83-wGNe3v-A_ZVh_HD7Hh44VYuPndANmIHbyRsX6xnK3znDlMf4JRUTIEU3rOfJeMXxyl4STyK9yAfgR"
  },
  { dir: "SyncSpace_TaskDetail_A",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzgwOTBlMTY1M2YzYzQ5MWRhOTgzMWI1NDBkNjQ4OTgzEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0uib0cFK85y2eWFT9J8y9_hVTo--rLzARrl0uQl4muz_zmY-vBOQPRf4xxLn29EesAqhdLH-nKls4Cl784r23LRofbMQ7y3Awt9KZMKF9igd8ey20yETSWcvz9brQf_0FrwzUHz79eSbQ8VXpISp_xIB2Q8o4qnBhJRL0NqdLNeFJFqBsZAluhPX-z5lYybPekV6EuIITDPtilbA4aBOf6Qo51IJ6agBwOPsEnfLJn4QElILHilUS8JVvmJS"
  },
  { dir: "SyncSpace_TaskDetail_1920",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzhlZTk0YmJiYmRkNzRjMTU4NWJkZThkOWQxYTdlOWEyEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0uit0DCRpZDmpysDnCYa1QnsD82jwvRvMwz4yxIHIfPJeQpTyS3-nyGqtMghILIjXMBftE9OTjxpx8BKcxG9j8zqNxjkaU_WH69SXN1x8Cmlip539oW2Fkd0DNPZGZMLgVGWY4V4nIwNAWxtSNtnkZzDfG-o5WpsuuXV6GaX5s00y3Nf0Z7HeKG9NfeHmFc-Lcio89ch48DwBxaQnbCuvNbeWe72PrTTHgyjeu3-AbGbvT3vrKvgz-kMpZ2j"
  },
  { dir: "SyncSpace_TaskDetail_B",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzY5MmQ0M2UxZTVhYzQxYTZhYjkxOTMzMzkzMmZkYzU5EgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0uhWn5wdVIsBNkxIONXHUMi5lJ73cVRS57KHF5ZDrtI17qXizHzNNvAsiePurbX1ugxjMsuSrdIFy6nsInH16Xy9dxb9mCIB1MR-T7XGlvIMjOw2k3P5f3PNqvxVkw-KhIjeWX6zp9KFMvJK52TPHBhQyYItPWsaG--WZjJoSloPBCTQPyGaf-YM76aIQGQrH_QbpeRiAix2tOQHulHIojI0NjNFxNw28nGaFdcPSzieABBmRhp-_CCcti4"
  },
  { dir: "SyncSpace_BoardSettingsv2",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2QwNjg5YzEwY2QwYjQ2MjlhMDU4ZTFmZjEyN2RlYjJjEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0ui9RrsrklGpOaEEWajKb8BCA5Vx03KTHvZteEiGkpfYf-9zbAx-KCmKjbuZ45ErtufBewPBK9zOwov5aTy723tJqxsc1FOWITnY1yW_P2A1B5fiY-ehH8-g1o2RMn2IznMSBigc0h2AWUtq5FIi7CYHRu5oal8bMK5zeDMZeoQ1uQVbmlObvJq4W7sbwMP-3aF9Lei0ikqYOKl_UeGAAFfO2VuI8LdzPk2bDY3pWyONeZm7H-pH1FIiZZw"
  },
  { dir: "SyncSpace_ProjectsList_v2",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzk3MjRkYmVhNTQwMDQ2ZTNhNDc5MzYwYjAyZGVmNThiEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0ujg6z0bBncuryRwwd8gVC9Ss5KIpLBmwz67XpTqzc8CToQzwISk9Ew5G9fEi6qBfzks9rCMd0lhxlFjZe1iwxwAOXSJLnXJSARGPN-XSQkYSD-4GxbLEJr9pTsfUFH3zZIAV_NU91Wqa4QdWAA6bdIhtOmFOFaFQb7V_fZwsxU3rRWvAjOeVGyfel8fXCEmQYr5DQ6p5BC7XOZi2XinT2KY7wGIBzXRYSJIrI8ccNZWFmh-H6nqr0VIabY0"
  },
  { dir: "SyncSpace_Login",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2EyNzc3NjViMDhlMTQ0OTdhMDI2NTBjY2Q5NDNmNjdlEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0ujuTyddHr74U5n4G3AHq9btdsUGN-vlAdEJQOEYy1sYJQ-hysSNzeIT7d-mgTu2u8BkvxccBoJCy1m-vTIl56AsTBeYUofjAFG3DYcZLCJPDRbjAveoj2dh_zaRYfytktPwO_HiJcummotgFRMtOAl0_mnxaQZMljEooig5mvkoYXIr5oliBtboflwPmUGydUho_yjF3bO1_BpXkYm3dMFxax7uMKZe5ez1ShCVLaqoe7Rm5R8Cjc4trOjv"
  },
  { dir: "SyncSpace_NewBoardCreation",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2Q1NWExN2VhZmNiNzQ0M2FhNjI1MjU0MmVmMWMzY2RmEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0ugELlSlOW_foEwIe-E7V05rcRYFDH6a2tJekXd8-jfxnzONpbwsmIGrm3wkWhRTKMWxH1vosRtvuQxq99fYuh2Xv_G9wUJ6zVsW9BBjGyuL1EXrwr9tltLdpqWPTNB6tRhCF1pYdFgVF55UHzfV9TVWj6uCOgTEgGTy4kSvnPyW-2m0W531qISpXEorUju9ntvUvyU81V7C_nlfkKqQ0p-vx3HguwFjo0EU951ssL8SLqcu6uxg6hGZ9F0"
  },
  { dir: "SyncSpace_Profilev2",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sXzk1ODQ5MTIzN2U4YzQzN2VhZWUyMTIzYWRmYjFjMmFiEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0ujMHomjSsbFlEk1_7Rf4g6rygNuOGw8zOVrh1bhrPInJ05Rhz_kXqTY-iYI_aK1yH0sNsdIAjIJcFT4DDub3TsE41AalsrCVMYAz5zpKGwTMXsp009noN8bRoWonyYdfIfsLnwFkw5BW_R5WChEsSowuH-gnWSdoMEWY3803kI2mSD7BjPSaGZfRyVlnVfNfGeS9QpURD9BEq3hwJ-JqakKTJyGiM-c2DXEXBVS2xvYYd4u3qJeMpSp7Uc"
  },
  { dir: "SyncSpace_Archive",
    html: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ8Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpbCiVodG1sX2U1YjJkZGM0MmE4NTRhZjk5YzdiMGJkOTBmMGIxZDFiEgsSBxDU3prNqwQYAZIBJAoKcHJvamVjdF9pZBIWQhQxNDA1NDM4MzE2NTI4NDY2MjMzNg&filename=&opi=89354086",
    img: "https://lh3.googleusercontent.com/aida/ADBb0ugSdzGQxQFcWEsTcQxMhrajVNU8WcsXzRrHpPYzQBjPN9pY9eEE8YjtZUzWumg6RB7fX4cBQBIfQQgPOhr4djFmsW04qQWGruppfM_olLrrJZMArGCg9poFPqbLhJgkEB7SYyTJGMkNlM_JRgW03b1rkXR8k4_aq_7j09XtcXSjPDSLQhFqUrq1ojvx7H4KZlVClwqvT00hKm5nxNFslRSncyBohzfqMLtidZ6ShcNPxMjoTizOwlpfyO3u"
  }
];

async function main() {
  const baseDir = path.join(__dirname, 'Design v2', 'Stitch Exports New');
  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
  }

  for (const item of downloads) {
    const itemDir = path.join(baseDir, item.dir);
    if (!fs.existsSync(itemDir)) {
      fs.mkdirSync(itemDir);
    }
    console.log(`Downloading ${item.dir}...`);
    try {
      const htmlRes = await fetch(item.html);
      const htmlText = await htmlRes.text();
      fs.writeFileSync(path.join(itemDir, 'code.html'), htmlText);

      // We skip images to save time and bandwidth if we don't strictly need them
      // const imgRes = await fetch(item.img);
      // const imgBuffer = await imgRes.arrayBuffer();
      // fs.writeFileSync(path.join(itemDir, 'screen.png'), Buffer.from(imgBuffer));
    } catch (e) {
      console.error('Failed to download', item.dir, e);
    }
  }
}

main();
