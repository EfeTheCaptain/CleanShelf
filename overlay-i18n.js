(() => {
  'use strict';
  const CS = globalThis.CleanShelf;
  if (!CS || CS.aborted) return;

  /**
   * @typedef {Object.<string, string>} I18nDict
   */

  /**
   * @typedef {Object} CleanShelfI18nModule
   * @property {(key: string, params?: Record<string, string|number>) => string} t
   * @property {() => void} applyTranslations
   * @property {(html: string) => string} sanitizeHtml
   */

  const dict = {
    en: {
      app_title: 'CleanShelf',
      app_subtitle: 'Save, folder, and copy your code snippets locally.',
      new_snippet: 'New snippet',
      edit_snippet: 'Edit snippet',
      title_placeholder: 'Title',
      folder_placeholder: 'Folder',
      folder_locked: 'Folder (locked)',
      content_placeholder: 'Paste your snippet here…',
      btn_save: 'Save',
      btn_update: 'Update',
      btn_cancel: 'Cancel',
      btn_undo: 'Undo',
      your_snippets: 'Your snippets',
      empty_no_snippets: 'No snippets found.',
      empty_folder: 'This folder is empty.',
      load_failed: 'Could not load snippets. Open Debug.',
      untitled: 'Untitled',
      copy: 'Copy',
      card_hint: 'Click to copy. Right-click for options.',
      search_placeholder: 'Search snippets by title, content, or folder...',
      btn_folder: '+ Folder',
      btn_subfolder: '+ Subfolder',
      btn_snippet: '+ Snippet',
      btn_back: '← Back',
      btn_compact: 'Compact',
      btn_expand: 'Expand',
      draft_label: 'Draft',
      menu_edit: 'Edit',
      menu_delete: 'Delete',
      menu_rename: 'Rename',
      menu_sort_newest: 'Sort Newest',
      menu_sort_az: 'Sort A-Z',
      menu_insert_subfolder: 'Insert Subfolder',
      menu_move_folder: 'Move to folder…',
      menu_move_root: 'Unfiled',
      btn_debug: 'Debug ▾',
      btn_debug_up: 'Debug ▴',
      btn_all_tips: 'All tips',
      btn_tips: '? Tips',
      tip_title: 'CleanShelf Tips',
      opt_title: 'Options',
      opt_layout: 'Layout',
      opt_grid: 'Folder grid (icons, 3 columns)',
      opt_list: 'List (grouped by folder)',
      opt_theme: 'Color scheme',
      opt_dark: 'Dark',
      opt_light: 'Light',
      opt_dracula: 'Dracula',
      opt_nord: 'Nord',
      opt_sepia: 'Sepia',
      opt_dark_sepia: 'Dark Sepia',
      opt_contrast: 'Contrast',
      opt_normal: 'Normal',
      opt_high: 'High',
      opt_font_size: 'Font size',
      opt_sm: 'Small',
      opt_md: 'Medium',
      opt_lg: 'Large',
      opt_draft_rate: 'Draft Save Rate',
      opt_fast: 'Fast (400ms after typing stops)',
      opt_relaxed: 'Relaxed (2 seconds after typing stops)',
      opt_data: 'Data',
      opt_data_hint:
        'Export downloads stored snippets and folders. Replace overwrites all current snippets and folders with the file. Merge overwrites matching IDs and keeps other items.',
      opt_export: 'Export JSON',
      opt_import_replace: 'Import (Replace)',
      opt_import_merge: 'Import (Merge)',
      opt_language: 'Language',
      opt_english: 'English',
      opt_turkish: 'Turkish',
      btn_move_up: 'Move up',
      btn_move_down: 'Move down',
      btn_minimum: 'Minimum',
      loose_snippets_hint: '+{count} loose snippets',
      debug_last_error: 'Last Error:',
      debug_checkup: 'Checkup:',
      debug_run: 'Run steps',
      debug_pass: 'PASS',
      debug_fail: 'FAIL',
      debug_run_step: 'RUN',
      check_storage_api: 'storage.local API',
      check_storage_round: 'storage round-trip',
      check_snippets: 'snippets readable',
      check_folders: 'folders readable',
      check_settings: 'settings readable',
      check_draft: 'draft round-trip',
      check_clipboard: 'clipboard API',
      check_crypto: 'crypto.randomUUID',
      check_dom: 'DOM refs bound',
      check_modules: 'module functions',
      toast_saved: 'Saved',
      toast_updated: 'Updated',
      toast_deleted: 'Snippet deleted',
      toast_folder_created: 'Folder created',
      toast_subfolder_created: 'Subfolder created',
      toast_subfolder_deleted: 'Subfolder deleted',
      toast_folder_deleted: 'Folder deleted',
      toast_folder_renamed: 'Folder renamed',
      toast_moved_main: 'Moved to main folder',
      toast_moved: 'Moved to {folder}',
      toast_all_passed: 'All checks passed',
      toast_checks_failed: 'Failed checks: {count}',
      toast_restored: 'Restored',
      toast_copied: 'Copied to clipboard',
      toast_nothing: 'Nothing to copy',
      toast_exported: 'Exported {count} items',
      toast_imported: 'Imported {count} items',
      err_empty: 'Add a title or content',
      err_save: 'Save failed',
      err_copy: 'Copy failed',
      err_export: 'Export failed',
      err_import: 'Import failed',
      err_import_read: 'Import read failed',
      err_import_too_large: 'Import too large (>10MB). Use smaller file.',
      err_folder_exists: 'Folder already exists',
      err_folder_reserved: 'That name is reserved. Choose another folder name.',
      prompt_new_folder: 'New folder name:',
      prompt_new_subfolder: 'New subfolder name:',
      prompt_rename_subfolder: 'Subfolder name:',
      time_just_now: 'just now',
      time_minutes: '{count}m ago',
      time_hours: '{count}h ago',
      time_days: '{count}d ago',
      confirm_delete_snippet: 'Delete this snippet?',
      confirm_delete_folder:
        'There are {count} snippets in "{folder}". Are you sure you want to delete?',
      confirm_unsaved:
        'You have unsaved changes to this snippet.\n\nClick OK to Update, or Cancel to Discard changes.',
      confirm_duplicate:
        'A snippet titled "{title}" already exists in this folder.\n\nClick OK to REPLACE it.\nClick Cancel to ADD AS NEW.',
      confirm_delete_subfolder:
        'Delete subfolder "{name}"? Snippets inside will be moved to the main folder.\n\nTip: double-click a subfolder header to rename it.',
      confirm_import_merge:
        'Merge {count} items from file into your {current} items? Existing items with the same ID will be overwritten.',
      confirm_import_replace: 'Replace {current} item(s) with {count} from file?',
      tip_rc: '<strong>Right-click</strong> snippets or folders for more options.',
      tip_backup: '<strong>Dev is not responsible for data loss. BACKUP YOUR DATA!</strong>',
      tip_local:
        '<strong>Data stays in your browser (up to ~10MB).</strong> No tracking. No network calls.',
      tip_copy: 'Click any snippet card to instantly <strong>copy it to your clipboard</strong>.',
      tip_drag: 'Drag & drop snippets onto folders to move them.',
      tip_reorder:
        'Drag & drop snippets inside a folder to <strong>manually reorder them</strong>.',
      tip_subfolder:
        'Right-click a folder and select <strong>Insert Subfolder</strong> to group snippets.',
      tip_rename:
        '<strong>Double-click a Subfolder header</strong> to rename it. Right-click deletes it.',
      tip_drag_sub: 'Drag & drop snippets onto a <strong>Subfolder</strong> to group them.',
      tip_all_settings: 'More tips: Settings → All tips.',
      tip_search: 'Search matches title, content, folder and subfolder names.',
      tip_folder_form:
        'Type a title and content in the right panel and press Save to create a snippet in this folder.',
      tip_move:
        'Right-click a snippet and select <strong>Move to folder</strong> to move it elsewhere.',
      footer_backup: 'Click Gear icon to backup and export your data.',
    },
    tr: {
      app_title: 'CleanShelf',
      app_subtitle: 'Kod parçacıklarınızı yerel olarak kaydedin, klasörleyin ve kopyalayın.',
      new_snippet: 'Yeni parçacık',
      edit_snippet: 'Parçacığı düzenle',
      title_placeholder: 'Başlık',
      folder_placeholder: 'Klasör',
      folder_locked: 'Klasör (kilitli)',
      content_placeholder: 'Kod parçacığınızı buraya yapıştırın…',
      btn_save: 'Kaydet',
      btn_update: 'Güncelle',
      btn_cancel: 'İptal',
      btn_undo: 'Geri Al',
      your_snippets: 'Parçacıklarınız',
      empty_no_snippets: 'Parçacık bulunamadı.',
      empty_folder: 'Bu klasör boş.',
      load_failed: "Parçacıklar yüklenemedi. Hata Ayıklama'yı açın.",
      untitled: 'Başlıksız',
      copy: 'Kopyala',
      card_hint: 'Kopyalamak için tıklayın. Seçenekler için sağ tıklayın.',
      search_placeholder: 'Başlık, içerik veya klasöre göre arayın...',
      btn_folder: '+ Klasör',
      btn_subfolder: '+ Alt Klasör',
      btn_snippet: '+ Parçacık',
      btn_back: '← Geri',
      btn_compact: 'Sıkıştır',
      btn_expand: 'Genişlet',
      draft_label: 'Taslak',
      menu_edit: 'Düzenle',
      menu_delete: 'Sil',
      menu_rename: 'Yeniden Adlandır',
      menu_sort_newest: 'En Yeniye Göre Sırala',
      menu_sort_az: "A-Z'ye Göre Sırala",
      menu_insert_subfolder: 'Alt Klasör Ekle',
      menu_move_folder: 'Başka Klasöre Taşı…',
      menu_move_root: 'Klasörsüz',
      btn_debug: 'Hata Ayıklama ▾',
      btn_debug_up: 'Hata Ayıklama ▴',
      btn_all_tips: 'Tüm ipuçları',
      btn_tips: '? İpuçları',
      tip_title: 'CleanShelf İpuçları',
      opt_title: 'Ayarlar',
      opt_layout: 'Düzen',
      opt_grid: 'Klasör ızgarası (simgeler, 3 sütun)',
      opt_list: 'Liste (klasöre göre gruplandırılmış)',
      opt_theme: 'Renk şeması',
      opt_dark: 'Koyu',
      opt_light: 'Açık',
      opt_dracula: 'Dracula',
      opt_nord: 'Nord',
      opt_sepia: 'Sepya',
      opt_dark_sepia: 'Koyu Sepya',
      opt_contrast: 'Kontrast',
      opt_normal: 'Normal',
      opt_high: 'Yüksek',
      opt_font_size: 'Yazı boyutu',
      opt_sm: 'Küçük',
      opt_md: 'Orta',
      opt_lg: 'Büyük',
      opt_draft_rate: 'Taslak Kaydetme Hızı',
      opt_fast: 'Hızlı (yazmayı bıraktıktan 400ms sonra)',
      opt_relaxed: 'Rahat (yazmayı bıraktıktan 2 saniye sonra)',
      opt_data: 'Veri',
      opt_data_hint:
        'Dışa aktar kayıtlı parçacık ve klasörleri indirir. Değiştir, mevcut tüm parçacık ve klasörlerin üzerine dosyayı yazar. Birleştir, aynı kimlikli öğelerin üzerine yazar, diğerlerini korur.',
      opt_export: 'JSON Dışa Aktar',
      opt_import_replace: 'İçe Aktar (Değiştir)',
      opt_import_merge: 'İçe Aktar (Birleştir)',
      opt_language: 'Dil',
      opt_english: 'İngilizce',
      opt_turkish: 'Türkçe',
      btn_move_up: 'Yukarı taşı',
      btn_move_down: 'Aşağı taşı',
      btn_minimum: 'Sadece başlık',
      loose_snippets_hint: '+{count} dağınık not',
      debug_last_error: 'Son Hata:',
      debug_checkup: 'Kontrol:',
      debug_run: 'Adımları çalıştır',
      debug_pass: 'BAŞARILI',
      debug_fail: 'BAŞARISIZ',
      debug_run_step: 'ÇALIŞIYOR',
      check_storage_api: 'storage.local API',
      check_storage_round: 'depolama gidiş-dönüş',
      check_snippets: 'parçacıklar okunabilir',
      check_folders: 'klasörler okunabilir',
      check_settings: 'ayarlar okunabilir',
      check_draft: 'taslak gidiş-dönüş',
      check_clipboard: 'pano API',
      check_crypto: 'crypto.randomUUID',
      check_dom: 'DOM referansları bağlı',
      check_modules: 'modül fonksiyonları',
      toast_saved: 'Kaydedildi',
      toast_updated: 'Güncellendi',
      toast_deleted: 'Parçacık silindi',
      toast_folder_created: 'Klasör oluşturuldu',
      toast_subfolder_created: 'Alt klasör oluşturuldu',
      toast_subfolder_deleted: 'Alt klasör silindi',
      toast_folder_deleted: 'Klasör silindi',
      toast_folder_renamed: 'Klasör yeniden adlandırıldı',
      toast_moved_main: 'Ana klasöre taşındı',
      toast_moved: '{folder} klasörüne taşındı',
      toast_all_passed: 'Tüm kontroller geçti',
      toast_checks_failed: 'Başarısız kontrol: {count}',
      toast_restored: 'Geri yüklendi',
      toast_copied: 'Panoya kopyalandı',
      toast_nothing: 'Kopyalanacak bir şey yok',
      toast_exported: '{count} öğe dışa aktarıldı',
      toast_imported: '{count} öğe içe aktarıldı',
      err_empty: 'Bir başlık veya içerik ekleyin',
      err_save: 'Kaydetme başarısız',
      err_copy: 'Kopyalama başarısız',
      err_export: 'Dışa aktarma başarısız',
      err_import: 'İçe aktarma başarısız',
      err_import_read: 'İçe aktarma okuması başarısız',
      err_import_too_large: 'İçe aktarma çok büyük (>10MB). Daha küçük bir dosya kullanın.',
      err_folder_exists: 'Klasör zaten var',
      err_folder_reserved: 'Bu ad ayrılmış. Başka bir klasör adı seçin.',
      prompt_new_folder: 'Yeni klasör adı:',
      prompt_new_subfolder: 'Yeni alt klasör adı:',
      prompt_rename_subfolder: 'Alt klasör adı:',
      time_just_now: 'az önce',
      time_minutes: '{count} dk önce',
      time_hours: '{count} sa önce',
      time_days: '{count} gün önce',
      confirm_delete_snippet: 'Bu parçacık silinsin mi?',
      confirm_delete_folder:
        '"{folder}" klasöründe {count} parçacık var. Silmek istediğinizden emin misiniz?',
      confirm_unsaved:
        "Kaydedilmemiş değişiklikleriniz var.\n\nGüncellemek için Tamam'a, İptal etmek için İptal'e tıklayın.",
      confirm_duplicate:
        '"{title}" başlıklı bir parçacık bu klasörde zaten var.\n\nDeğiştirmek için Tamam\'a, yeni olarak eklemek için İptal\'e tıklayın.',
      confirm_delete_subfolder:
        '"{name}" alt klasörü silinsin mi? İçindeki parçacıklar ana klasöre taşınacak.\n\nİpucu: yeniden adlandırmak için alt klasör başlığına çift tıklayın.',
      confirm_import_merge:
        'Dosyadaki {count} öğe mevcut {current} öğeyle birleştirilsin mi? Aynı kimliğe sahip mevcut öğelerin üzerine yazılacak.',
      confirm_import_replace: 'Mevcut {current} öğe, dosyadaki {count} öğeyle değiştirilsin mi?',
      tip_rc: 'Daha fazla seçenek için parçacıklara veya klasörlere <strong>sağ tıklayın</strong>.',
      tip_backup:
        '<strong>Geliştirici veri kaybından sorumlu değildir. VERİLERİNİZİ YEDEKLEYİN!</strong>',
      tip_local:
        "<strong>Veriler tarayıcınızda kalır (~10MB'a kadar).</strong> İzleme yok. Ağ çağrısı yok.",
      tip_copy: 'Panonuza kopyalamak için herhangi bir parçacığa tıklayın.',
      tip_drag: 'Taşımak için parçacıkları sürükleyip klasörlere bırakın.',
      tip_reorder: 'Manuel sıralamak için klasör içindeki parçacıkları sürükleyip bırakın.',
      tip_subfolder:
        "Gruplamak için bir klasöre sağ tıklayın ve <strong>Alt Klasör Ekle</strong>'yi seçin.",
      tip_rename:
        'Yeniden adlandırmak için <strong>Alt Klasör başlığına çift tıklayın</strong>. Sağ tık siler.',
      tip_drag_sub:
        "Gruplamak için parçacıkları bir <strong>Alt Klasör'e</strong> sürükleyip bırakın.",
      tip_all_settings: 'Daha fazla ipucu: Ayarlar → Tüm ipuçları.',
      tip_search: 'Arama başlık, içerik, klasör ve alt klasör adlarını eşleştirir.',
      tip_folder_form:
        "Sağ panelde başlık ve içerik girin ve klasörde parçacık oluşturmak için Kaydet'e basın.",
      tip_move:
        'Başka yere taşımak için bir parçacığa sağ tıklayın ve <strong>Başka Klasöre Taşı</strong> seçin.',
      footer_backup: 'Yedeklemek ve dışa aktarmak için Dişli simgesine tıklayın.',
    },
  };

  function t(key, params) {
    const lang = CS.state?.settings?.language || 'en';
    const list = dict[lang] || dict.en;
    let str = list[key] || dict.en[key] || key;

    if (params) {
      for (const k in params) {
        str = str.replace(new RegExp(`{${k}}`, 'g'), () => String(params[k]));
      }
    }
    return str;
  }

  function sanitizeHtml(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    const allowedTags = new Set(['strong', 'b', 'em', 'i', 'br', 'span']);
    const allowedAttrs = new Set(['class', 'style']);
    const elements = [...template.content.querySelectorAll('*')];
    for (const el of elements) {
      if (!allowedTags.has(el.tagName.toLowerCase())) {
        el.replaceWith(...el.childNodes);
        continue;
      }
      for (const attr of [...el.attributes]) {
        if (!allowedAttrs.has(attr.name)) el.removeAttribute(attr.name);
      }
    }
    return template.innerHTML;
  }

  function applyTranslations() {
    const shadow = CS.ui && CS.ui.shadow;
    if (!shadow) return;
    const lang = CS.state?.settings?.language || 'en';
    if (CS.ui && CS.ui.host) CS.ui.host.lang = lang;

    shadow.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });

    shadow.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      el.innerHTML = sanitizeHtml(t(key));
    });

    shadow.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.placeholder = t(key);
    });

    if (CS.state && CS.state.editingSnippetId) {
      if (CS.ui.formLabel) CS.ui.formLabel.textContent = t('edit_snippet');
      if (CS.ui.saveBtn) CS.ui.saveBtn.textContent = t('btn_update');
    } else {
      if (CS.ui.formLabel) CS.ui.formLabel.textContent = t('new_snippet');
      if (CS.ui.saveBtn) CS.ui.saveBtn.textContent = t('btn_save');
    }

    if (CS.ui.btnDebug) {
      const open = CS.ui.debug && CS.ui.debug.panel && !CS.ui.debug.panel.hidden;
      CS.ui.btnDebug.textContent = t(open ? 'btn_debug_up' : 'btn_debug');
    }

    if (CS.snippets) {
      if (typeof CS.snippets.updateLeftActionBtn === 'function') CS.snippets.updateLeftActionBtn();
      if (typeof CS.snippets.updateFolderInputState === 'function')
        CS.snippets.updateFolderInputState();
      if (typeof CS.snippets.renderSnippets === 'function') CS.snippets.renderSnippets();
    }
  }

  /** @type {CleanShelfI18nModule} */
  const i18n = { t, applyTranslations, sanitizeHtml };
  CS.i18n = i18n;
})();
