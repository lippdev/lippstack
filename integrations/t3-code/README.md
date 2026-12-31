# Lipp Code for T3 Code

Open a group's main chat from a pixel portrait, keep the rest of the conversations below it, and track decisions across products. Lipp Code is an unofficial [T3 Code custom frontend](https://t3.codes/docs/custom-frontends). This guide uses the Portuguese labels shown in the app.

<p align="center"><img src="images/captains.png" alt="Three example captains above the standard T3 group list" width="255"> &nbsp; <img src="images/portfolio.png" alt="A sample product linked to a T3 group in the portfolio" width="565"></p>

The screenshots use fictional projects and a simulated T3 sidebar. Your portfolio starts empty.

## Install on Windows or macOS

Use T3 Code desktop 0.1.16 or newer, Git and Node.js 20 or newer. Open T3 Code once. Save your drafts. A custom frontend can read conversations and run commands on connected computers. Keep its folder private. T3 Code can load changes to a trusted folder without asking again. Read the [desktop guide](https://github.com/lippdev/lipp-code/blob/8b249a8566d6753e508a1c7a927c0d332ebd1e45/docs/desktop.md) and review the code before trusting it.

1. Copy [lipp-code.patch](lipp-code.patch) into a new private folder outside the Lippstack repository. Open a terminal there. Run each command in order and stop if one fails. These steps build the portfolio version from a pinned copy of the [public project](https://github.com/lippdev/lipp-code).

   ```sh
   git clone https://github.com/lippdev/lipp-code.git lipp-code
   cd lipp-code
   git switch --detach 8b249a8566d6753e508a1c7a927c0d332ebd1e45
   git apply --check ../lipp-code.patch
   git apply ../lipp-code.patch
   npm ci
   npm run verify
   npm run build:desktop
   node dist-desktop/stamp.mjs
   ```

2. In T3 Code, open **View → Use Custom Frontend…**. Select the folder printed by the last command and confirm **Trust and Use** if you trust it. Keep the generated directory local. Never commit or distribute the generated T3 client.
3. Go to **Settings → Lipp Code** and choose **OLED**, **Glass** or **Dither**. Usage charts follow the selected Codex account and the selected Antigravity model family. The optional [compact rows](https://github.com/lippdev/lipp-code/tree/8b249a8566d6753e508a1c7a927c0d332ebd1e45/README.md#compact-sidebar) keep grouped chats on one line and show project details below ungrouped chats. Apply them separately if you want to change your existing layout.

## Set up a group

1. If your version offers **Settings → Labs → Thread groups**, enable it. In the sidebar, right-click a conversation, open the group menu and create a group. Use the same menu on a second conversation to add it to that group.
2. Right-click the main conversation in the group and select **Definir como capitão**. A complete group with one active pinned conversation can also select it automatically. A manual choice takes priority.
3. Use the view switch beside Search to show **Capitães**. Click the portrait to open the main conversation. Hover over the portrait to see its animation. Use the count badge to browse the group and right-click the portrait to edit its profile. Use **Original** to return to the native list.
4. Open the layers icon beside **Todos os workspaces**. Choose **Novo produto** if needed. Enter a name, choose a workspace, phase and model, select **Grupo do T3**, and click **Salvar alterações**. Each group can belong to one product.

## Connect existing conversations

![An example team with two conversations assigned and the remaining roles available on demand](images/team.png)

In **Equipe**, associate a role with an existing conversation in that group. Save the changes. For example, assign one conversation to engineering and a second to QA. Selecting a role creates no new chat and sends no messages.

Choose **Personalizado** under **Modelo** to define your own roles. Leave unused roles on **Sob demanda**.

Use **Memória** for the product context and **Decisões** for open questions. Try adding one pending decision, save it and open **Precisa de você**. Approving it records the choice. Use **Em atividade** for running chats. To track a milestone, open **Entregas → Nova entrega**, choose the product and save a title. Update the stage manually.

The workspace filter limits the captain view. Search and the original view remain global. Filters are a navigation aid. They do not change T3 permissions.

## Try a read-only summary

Click the count on a captain’s portrait. Open **Comandos → Resumir o grupo**. Inspect **Revisar mensagem**, then use **Copiar e abrir chat**. Paste and send only after you review the destination and text. The agent needs access to the relevant T3 tools. Lippstack skills are optional suggestions. Manage skills directly with your captain. The frontend does not install or sync plugins, create a team or start scheduled work automatically.

Product memory and approved decisions require the include option. Drafts can include group and chat identifiers, the captain’s mission and profile notes. Copying a draft puts it on the clipboard. Keep secrets out of these fields. Check the full message before sharing it. A command to create a routine can schedule work after you send it. Putting a product on standby does not cancel an existing routine. Manage those separately in T3 Code.

## Update, troubleshoot or restore

- Missing group? Confirm the environment, expand the group and check the active workspace. The sidebar uses the conversations T3 has loaded.
- Using a second computer? Connect both clients to the environment hosting the conversations. A unique shared pin can identify the same captain. Portfolio edits, assignments, decisions and profile settings are local to each device.
- After a T3 Code update, save your drafts, run `npm run build:desktop` in the patched checkout and run `node dist-desktop/stamp.mjs` again. Check the folder printed by the command. Apply a newer patch only to its matching base.
- To switch back, choose **View → Restore Bundled Frontend**. The native groups and chats remain in T3.

## Credits and terms

Lipp Code builds on [dither-code](https://github.com/alextyhwang/dither-code). See [LICENSE](LICENSE) for the PolyForm Noncommercial 1.0.0 terms. The pixel portraits come from [Captains](https://github.com/SoulSniper-V2/captains) under its [MIT license](Captains-LICENSE.txt).

Required Notice: Copyright 2026 Alex Wang (https://github.com/alextyhwang/dither-code)
