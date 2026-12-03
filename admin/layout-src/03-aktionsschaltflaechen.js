    function actionAriaMatches(role, aria) {
        var label = String(aria || '').toLowerCase();
        if (!role || !label) {
            return false;
        }
        if (role === 'up') {
            return label.indexOf('nach oben') >= 0 || label.indexOf('move up') >= 0 || label.indexOf('arrow up') >= 0;
        }
        if (role === 'down') {
            return label.indexOf('nach unten') >= 0 || label.indexOf('move down') >= 0 || label.indexOf('arrow down') >= 0;
        }
        if (role === 'del') {
            return label.indexOf('zeile löschen') >= 0 || label.indexOf('zeile loeschen') >= 0 ||
                label.indexOf('delete row') >= 0 || label.indexOf('remove row') >= 0;
        }
        if (role === 'clone') {
            return label.indexOf('klonen') >= 0 || label.indexOf('clone') >= 0 || label.indexOf('duplicate') >= 0;
        }
        if (role === 'add') {
            return label.indexOf('hinzufügen') >= 0 || label.indexOf('hinzufuegen') >= 0 || label.indexOf('add row') >= 0;
        }
        return false;
    }

    function findActionButtonByAria(root, role) {
        if (!root || !role || !root.querySelectorAll) {
            return null;
        }
        var buttons = root.querySelectorAll('.MuiIconButton-root, button');
        var i;
        for (i = 0; i < buttons.length; i += 1) {
            var btn = buttons[i];
            if (btn.closest('[data-bw-role], [data-bw-custom-add], [data-bw-custom-clone], [data-bw-edit-btn]')) {
                continue;
            }
            if (role === 'del' && btn.querySelector('.iob-ani-trash')) {
                return btn;
            }
            if (actionAriaMatches(role, btn.getAttribute('aria-label'))) {
                return btn;
            }
        }
        return null;
    }

    function findIcon(root, ids) {
        if (!root || !ids || !ids.length || !root.querySelector) {
            return null;
        }
        var i;
        for (i = 0; i < ids.length; i += 1) {
            var icon = root.querySelector('svg[data-testid="' + ids[i] + '"]');
            if (icon) {
                return icon.closest('.MuiIconButton-root, button');
            }
        }
        return findActionButtonByAria(root, roleForIconIds(ids));
    }

    function wrapNode(btn) {
        return btn ? (btn.closest('.MuiTooltip-root') || btn) : null;
    }

    function wrapFor(cell, ids) {
        return wrapNode(findIcon(cell, ids));
    }

    function tagWrap(wrap, role, col, show) {
        if (!wrap) {
            return;
        }
        wrap.removeAttribute('data-bw-disabled');
        wrap.setAttribute('data-bw-role', role);
        wrap.setAttribute('data-bw-show', show ? '1' : '0');
        wrap.style.removeProperty('order');
        wrap.style.removeProperty('flex');
        wrap.style.removeProperty('pointer-events');
        wrap.style.removeProperty('cursor');
        wrap.style.removeProperty('opacity');
        if (show) {
            wrap.setAttribute('data-bw-col', String(col));
            wrap.style.setProperty('grid-column', String(col), 'important');
            wrap.style.setProperty('grid-row', '1', 'important');
            wrap.style.setProperty('display', 'inline-flex', 'important');
            wrap.style.setProperty('justify-self', 'center', 'important');
            wrap.style.setProperty('align-self', 'center', 'important');
            wrap.style.setProperty('width', BTN_SIZE + 'px', 'important');
            wrap.style.setProperty('height', BTN_SIZE + 'px', 'important');
            wrap.style.removeProperty('position');
            wrap.style.removeProperty('left');
            styleActionSlot(wrap);
        } else {
            wrap.removeAttribute('data-bw-col');
            wrap.style.setProperty('display', 'none', 'important');
            wrap.style.removeProperty('grid-column');
            wrap.style.removeProperty('grid-row');
        }
    }

    function grayActionIcon(wrap) {
        if (!wrap) {
            return;
        }
        var role = wrap.getAttribute('data-bw-role');
        if (role) {
            applyActionRoleIcon(wrap, role, true);
            return;
        }
        wrap.querySelectorAll('svg path').forEach(function (path) {
            path.setAttribute('fill', '#cfcfcf');
            path.style.setProperty('fill', '#cfcfcf', 'important');
            path.style.setProperty('stroke', '#cfcfcf', 'important');
            path.style.setProperty('stroke-width', '0.8px', 'important');
        });
        wrap.querySelectorAll('img.bw-action-icon, img.bw-edit-icon').forEach(function (img) {
            img.style.setProperty('opacity', '0.38', 'important');
        });
    }

    function tagWrapDisabled(wrap, role, col) {
        if (!wrap) {
            return;
        }
        tagWrap(wrap, role, col, true);
        wrap.setAttribute('data-bw-disabled', '1');
        wrap.style.setProperty('pointer-events', 'none', 'important');
        wrap.style.setProperty('cursor', 'default', 'important');
        wrap.style.setProperty('background', '#f5f5f5', 'important');
        wrap.style.setProperty('background-color', '#f5f5f5', 'important');
        wrap.style.setProperty('border', '1px solid #e5e5e5', 'important');
        wrap.style.setProperty('box-shadow', 'none', 'important');
        var btn = wrap.querySelector('.MuiIconButton-root, button, .bw-action-btn');
        if (btn) {
            btn.setAttribute('disabled', 'disabled');
            btn.setAttribute('aria-disabled', 'true');
            btn.style.setProperty('pointer-events', 'none', 'important');
            btn.style.setProperty('cursor', 'default', 'important');
        }
        grayActionIcon(wrap);
    }


    function ensureAddSpacer(cell) {
        if (!cell) {
            return;
        }
        var sp = cell.querySelector('[data-bw-spacer="add"]');
        if (!sp) {
            sp = cell.ownerDocument.createElement('span');
            sp.setAttribute('data-bw-spacer', 'add');
            cell.appendChild(sp);
        }
        sp.setAttribute('data-bw-col', String(ADD_SPACER_COL));
        sp.style.setProperty('grid-column', String(ADD_SPACER_COL), 'important');
        sp.style.setProperty('grid-row', '1', 'important');
        sp.style.setProperty('display', 'inline-flex', 'important');
        sp.style.setProperty('width', BTN_SIZE + 'px', 'important');
        sp.style.setProperty('height', BTN_SIZE + 'px', 'important');
        sp.style.setProperty('visibility', 'hidden', 'important');
        sp.style.setProperty('pointer-events', 'none', 'important');
        sp.style.setProperty('margin', '0', 'important');
        sp.style.setProperty('padding', '0', 'important');
    }

    function clearAddSpacer(cell) {
        if (!cell) {
            return;
        }
        var sp = cell.querySelector('[data-bw-spacer="add"]');
        if (sp) {
            sp.remove();
        }
    }


    function isAddRow(row) {
        if (!row || !findIcon(row, ADD_IDS)) {
            return false;
        }
        if (row.querySelector('input, textarea, .MuiCheckbox-root, .MuiSwitch-root')) {
            return false;
        }
        if (row.querySelector(':scope > .MuiTableCell-root[colspan], :scope > td[colspan]')) {
            return true;
        }
        var tbody = row.parentElement;
        if (!tbody) {
            return false;
        }
        var rows = tbody.querySelectorAll(':scope > .MuiTableRow-root, :scope > tr');
        return rows.length > 1 && row === rows[rows.length - 1];
    }

    function isDataRow(row) {
        if (!row || isAddRow(row)) {
            return false;
        }
        if (row.getAttribute('data-bw-inline-panel') === '1') {
            return false;
        }
        if (row.querySelector('.MuiCheckbox-root, input[type="checkbox"], [data-bw-active-toggle="1"]')) {
            return true;
        }
        var inputs = row.querySelectorAll('input[type="text"], .MuiInputBase-input');
        return inputs.length >= 2;
    }

    function isKnownActionTestId(testId) {
        if (!testId) {
            return false;
        }
        var all = UP_IDS.concat(DOWN_IDS, CLONE_IDS, DEL_IDS, ADD_IDS);
        return all.indexOf(testId) >= 0;
    }

    function roleForIconIds(ids) {
        if (ids === DEL_IDS) {
            return 'del';
        }
        if (ids === CLONE_IDS) {
            return 'clone';
        }
        if (ids === UP_IDS) {
            return 'up';
        }
        if (ids === DOWN_IDS) {
            return 'down';
        }
        if (ids === ADD_IDS) {
            return 'add';
        }
        return '';
    }

    function wrapForRow(row, ids) {
        var role = roleForIconIds(ids);
        if (role) {
            var cell = getActionCell(row);
            if (cell) {
                var existing = cell.querySelector('[data-bw-role="' + role + '"]');
                if (existing) {
                    return existing;
                }
            }
        }
        return wrapNode(findIcon(row, ids));
    }

    function moveWrapToActionCell(cell, wrap) {
        if (!cell || !wrap) {
            return wrap;
        }
        if (wrap.parentElement !== cell) {
            cell.appendChild(wrap);
        }
        return wrap;
    }

    function cleanupSteuerungCell(row, actionCell) {
        var first = row.querySelector(':scope > .MuiTableCell-root:first-child, :scope > td:first-child');
        if (!first || first === actionCell) {
            return;
        }
        first.querySelectorAll('.MuiIconButton-root, button').forEach(function (btn) {
            var svg = btn.querySelector('svg[data-testid]');
            if (!svg || !isKnownActionTestId(svg.getAttribute('data-testid'))) {
                return;
            }
            var wrap = wrapNode(btn);
            if (wrap && !actionCell.contains(wrap)) {
                wrap.setAttribute('data-bw-show', '0');
                wrap.style.setProperty('display', 'none', 'important');
            }
        });
    }

    function findVentilTable(doc) {
        var tables = findAllAdminTables(doc);
        var i;
        for (i = 0; i < tables.length; i += 1) {
            tagAdminTable(tables[i]);
            if (isTab1VentilTable(tables[i])) {
                return tables[i];
            }
        }
        for (i = 0; i < tables.length; i += 1) {
            if (isVentilTable(tables[i])) {
                return tables[i];
            }
        }
        return tables[0] || null;
    }

    function isServicesTable(table) {
        if (!table) {
            return false;
        }
        var head = table.querySelector('.MuiTableHead-root');
        var text = head ? head.textContent : '';
        return text.indexOf('Nr') >= 0 && (
            text.indexOf('Dienst') >= 0 ||
            text.indexOf('Service') >= 0 ||
            text.indexOf('Konfiguration') >= 0 ||
            text.indexOf('Configuration') >= 0
        ) && text.indexOf('Name') < 0;
    }

    function zeitMasterLabelText(inp) {
        var form = inp && inp.closest('.MuiFormControlLabel-root');
        if (!form) {
            return '';
        }
        var label = form.querySelector('.MuiFormControlLabel-label');
        return ((label ? label.textContent : '') || '').replace(/\s+/g, ' ').trim();
    }

    function isZeitMasterLabel(text) {
        return text === 'Zeitsteuerung' || text === 'Time control';
    }

    function tableTabPanelHasSchleifeAktiv(table) {
        if (!table) {
            return false;
        }
        var panel = table.closest('[role="tabpanel"]');
        if (!panel) {
            panel = getAdapterRoot(table.ownerDocument);
        }
        if (!panel) {
            return false;
        }
        var direct = panel.querySelector('input[type="checkbox"][name="schleifeAktiv"], input[type="checkbox"][id="schleifeAktiv"], input[type="checkbox"][id*="schleifeAktiv"]');
        if (direct && !direct.closest('.MuiTable-root')) {
            return true;
        }
        var inputs = panel.querySelectorAll('input[type="checkbox"]');
        var i;
        for (i = 0; i < inputs.length; i += 1) {
            var inp = inputs[i];
            if (inp.closest('.MuiTable-root')) {
                continue;
            }
            var key = ((inp.getAttribute('name') || '') + ' ' + (inp.id || '')).toLowerCase();
            if (key.indexOf('schleifeaktiv') >= 0) {
                return true;
            }
            if (isZeitMasterLabel(zeitMasterLabelText(inp))) {
                return true;
            }
        }
        return false;
    }

