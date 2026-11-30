import * as fs from "fs";
import * as path from "path";
import { BuildBase } from "./BuildBase";
import { Lang, LangResDir, ResDir } from "./Const";
import { GetAllDir, GetAllFile, MakeDir, removeEmptyDir } from "./Utils";


export class BuildProcessRes extends BuildBase {
	doBuild() {
		this.replaceSpineName();
		this.moveLobbyVoice();
		this.copyBundleCharTextures();
		this.copyBundleTitleTextures();
		this.moveCharIllustTexture();
		removeEmptyDir(LangResDir);
	}

	/** 替换spine文件名 */
	private replaceSpineName() {
		Lang.forEach(v => {
			const spineDir = path.join(LangResDir, v, "extendRes/charactor");
			if (fs.existsSync(spineDir) == false) return;
			const files = GetAllFile(spineDir, true, true, v => v.endsWith(".atlas.txt") || v.endsWith(".skel.txt"));
			files.forEach(v => {
				fs.renameSync(v, v.replace(".atlas.txt", ".atlas").replace(".skel.txt", ".skel"));
			});
		});
	}

	/** 移动lobby角色语音到lobby文件夹 */
	private moveLobbyVoice() {
		const targetDir = path.join(ResDir, "audio/sound");
		GetAllDir(targetDir, false, true).forEach(v => {
			const allLobbyVoice = GetAllFile(v, false, true, v => v.startsWith("lobby_") && v.endsWith(".mp3"));
			if (allLobbyVoice.length == 0) return;
			const lobbyDir = path.join(v, "lobby");
			if (!fs.existsSync(lobbyDir))
				fs.mkdirSync(lobbyDir);
			allLobbyVoice.forEach(v => {
				fs.renameSync(v, path.join(lobbyDir, path.basename(v)));
			});
		});
	}

	/** 把bundles里的角色图片复制到项目里 */
	private copyBundleCharTextures() {
		const bundleCharTexPath = "E:/study/IT/Projects/Laya/laya_framework_tool/code/quehun_bundle/data/extract/myassets/deco/character";
		const allSubDir = GetAllDir(bundleCharTexPath);
		Lang.forEach(v => {
			const dirPath = path.join(LangResDir, v, "extendRes/charactor");
			allSubDir.forEach(av => {
				const avPath = path.join(dirPath, av);
				if (!fs.existsSync(avPath)) {
					MakeDir(avPath);
					const texDirPath = path.join(bundleCharTexPath, av);
					const allTexs = GetAllFile(texDirPath, true, true, v => v.endsWith(".png") || v.endsWith(".jpg"));
					allTexs.forEach(tex => {
						const filename = path.basename(tex);
						fs.copyFileSync(tex, path.join(avPath, filename));
					});
				}
			});
		});
	}

	/** 把bundles里的称号图片复制到项目里 */
	private copyBundleTitleTextures() {
		const bundleCharTexPath = "E:/study/IT/Projects/Laya/laya_framework_tool/code/quehun_bundle/data/extract/myassets/deco/title";
		const allSubDir = GetAllDir(bundleCharTexPath, false, true);
		allSubDir.forEach(v => {
			Lang.forEach(lv => {
				const sourceDirPath = path.join(v, "pic", lv);
				if (!fs.existsSync(sourceDirPath)) return;
				const allTex = GetAllFile(sourceDirPath, true, true, v => v.endsWith(".png") || v.endsWith(".jpg"));
				if (!allTex.length) return;
				const targetDir = path.join(LangResDir, lv, "extendRes/title");
				allTex.forEach(tex => {
					const filename = path.basename(tex);
					const targetPath = path.join(targetDir, filename.replace("_item.png", "_item.jpg"));
					if (!fs.existsSync(targetPath))
						fs.copyFileSync(tex, targetPath);
				});
			});
		});
	}

	/** 把charactor子目录中的图片提取到顶层目录 */
	private moveCharIllustTexture() {
		Lang.forEach(v => {
			const charDir = path.join(LangResDir, v, "extendRes/charactor");
			if (fs.existsSync(charDir) == false) return;
			const subDirs = GetAllDir(charDir, false, false).filter(v => !isNaN(+v));
			subDirs.forEach(sv => {
				const dir = path.join(charDir, sv);
				const texes = GetAllFile(dir, true, true, v => v.endsWith(".png") || v.endsWith(".jpg"));
				texes.forEach(v => {
					const filename = path.basename(v);
					fs.renameSync(v, path.join(dir, filename));
				});
			});
		});
	}
}