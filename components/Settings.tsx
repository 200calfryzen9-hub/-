import React, { useState } from 'react';
import { Settings as SettingsType, Cow, BreedingStatus } from '../types';
import { Save, Download, Upload, FileText, Database } from 'lucide-react';

interface SettingsProps {
    settings: SettingsType;
    onSave: (s: SettingsType) => void;
    cows: Cow[];
    onImportCows: (cows: Cow[]) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onSave, cows, onImportCows }) => {
    const [csvText, setCsvText] = useState('');
    const [showImportModal, setShowImportModal] = useState(false);

    // Export Data as JSON
    const handleExport = () => {
        const dataStr = JSON.stringify(cows, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        const exportFileDefaultName = `wagyumate_backup_${new Date().toISOString().slice(0,10)}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };

    // Import Data from JSON (Backup Restore)
    const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
        const fileReader = new FileReader();
        if (event.target.files && event.target.files.length > 0) {
            fileReader.readAsText(event.target.files[0], "UTF-8");
            fileReader.onload = e => {
                if (e.target && e.target.result) {
                    try {
                        const parsedData = JSON.parse(e.target.result as string);
                        if (Array.isArray(parsedData)) {
                            if(window.confirm('現在のデータを上書きしますか？この操作は取り消せません。')) {
                                onImportCows(parsedData);
                                alert('復元が完了しました');
                            }
                        }
                    } catch (error) {
                        alert('ファイルの読み込みに失敗しました');
                    }
                }
            };
        }
    };

    // Import CSV (Register Cows)
    const handleImportCsv = () => {
        if (!csvText) return;
        
        const lines = csvText.trim().split('\n');
        const newCows: Cow[] = [];
        
        try {
            lines.forEach((line, idx) => {
                // Expect: earTag, name, birthDate, fatherName, motherFatherName
                const parts = line.split(',');
                if (parts.length >= 3) {
                   const newCow: Cow = {
                       id: Date.now().toString() + idx,
                       earTag: parts[0].trim(),
                       name: parts[1].trim(),
                       birthDate: parts[2].trim(), // Expect YYYY-MM-DD
                       fatherName: parts[3]?.trim() || '',
                       motherFatherName: parts[4]?.trim() || '',
                       status: BreedingStatus.EMPTY, // Default
                       events: [],
                       badges: []
                   };
                   newCows.push(newCow);
                }
            });
            
            if (newCows.length > 0) {
                 if(window.confirm(`${newCows.length}頭の牛を追加しますか？`)) {
                     // In a real app we might want to merge, here we just append or replace. 
                     // Let's append to existing for CSV import.
                     onImportCows([...cows, ...newCows]);
                     setShowImportModal(false);
                     setCsvText('');
                 }
            } else {
                alert('有効なデータが見つかりませんでした');
            }
        } catch (e) {
            alert('CSVの解析に失敗しました');
        }
    };

    return (
        <div className="p-4 space-y-6 pb-24">
             <h1 className="text-2xl font-bold text-gray-900">設定</h1>
             
             {/* Parameters */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
                 <h2 className="font-bold text-lg border-b pb-2">目標設定</h2>
                 <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">
                         目標空胎日数 (日)
                     </label>
                     <input 
                        type="number" 
                        defaultValue={settings.targetEmptyDays}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wagyu-500 outline-none"
                     />
                 </div>

                 <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">
                         目標分娩間隔 (日)
                     </label>
                     <input 
                        type="number" 
                        defaultValue={settings.targetCalvingInterval}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wagyu-500 outline-none"
                     />
                 </div>

                 <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">
                         初回授精開始目安 (日)
                     </label>
                     <input 
                        type="number" 
                        defaultValue={settings.firstInseminationDays}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wagyu-500 outline-none"
                     />
                 </div>

                 <button className="w-full bg-wagyu-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 active:bg-wagyu-700">
                     <Save size={20} />
                     設定を保存
                 </button>
             </div>
             
             {/* Useful Features / Data Management */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
                 <h2 className="font-bold text-lg border-b pb-2 flex items-center gap-2">
                     <Database size={20} className="text-wagyu-600" />
                     便利機能・データ管理
                 </h2>
                 
                 <div className="grid grid-cols-1 gap-3">
                     <button 
                        onClick={handleExport}
                        className="w-full border border-gray-300 text-gray-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50"
                     >
                         <Download size={20} />
                         バックアップ保存 (JSON)
                     </button>
                     
                     <div className="relative">
                        <input 
                            type="file" 
                            accept=".json" 
                            onChange={handleImportBackup}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <button className="w-full border border-gray-300 text-gray-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 pointer-events-none">
                            <Upload size={20} />
                            バックアップ復元
                        </button>
                     </div>

                     <button 
                        onClick={() => setShowImportModal(true)}
                        className="w-full border border-wagyu-200 text-wagyu-700 bg-wagyu-50 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-wagyu-100"
                     >
                         <FileText size={20} />
                         一括登録 (CSV)
                     </button>
                 </div>
                 
                 <div className="pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-400 mb-2 text-center">※全データの削除などは復元できないためご注意ください</p>
                    <button 
                        onClick={() => {
                            if(window.confirm('【警告】すべてのデータを削除しますか？')) {
                                if(window.confirm('本当に全て削除しますか？この操作は取り消せません。')) {
                                    onImportCows([]);
                                }
                            }
                        }}
                        className="w-full text-red-500 text-sm py-2 hover:underline"
                    >
                        すべてのデータをリセット
                    </button>
                 </div>
             </div>

             {/* CSV Import Modal */}
             {showImportModal && (
                 <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                     <div className="bg-white w-full max-w-lg rounded-xl p-6 shadow-2xl">
                         <h3 className="text-lg font-bold mb-4">牛の一括登録 (CSV)</h3>
                         <p className="text-sm text-gray-500 mb-2">
                             以下の形式で入力してください（ヘッダー不要）:<br/>
                             <code>耳標番号,名号,生年月日(YYYY-MM-DD),父牛,母の父</code>
                         </p>
                         <textarea 
                            className="w-full h-40 border border-gray-300 rounded-lg p-2 font-mono text-sm mb-4"
                            placeholder="1234567890,はなこ,2020-01-01,福之姫,安福久..."
                            value={csvText}
                            onChange={e => setCsvText(e.target.value)}
                         />
                         <div className="flex gap-3">
                             <button 
                                onClick={handleImportCsv}
                                className="flex-1 bg-wagyu-600 text-white font-bold py-3 rounded-xl"
                             >
                                 登録する
                             </button>
                             <button 
                                onClick={() => setShowImportModal(false)}
                                className="flex-1 bg-gray-100 text-gray-600 font-bold py-3 rounded-xl"
                             >
                                 キャンセル
                             </button>
                         </div>
                     </div>
                 </div>
             )}

             <div className="text-center text-xs text-gray-400 mt-8">
                 WagyuMate v1.0.0
             </div>
        </div>
    )
}