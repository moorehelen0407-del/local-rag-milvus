import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, FileText, Settings, Loader2, CheckCircle2, ChevronRight, File, Database } from 'lucide-react';
import { clsx } from 'clsx';

const API_BASE = 'http://localhost:8001';

const KnowledgeBase = () => {
    const [file, setFile] = useState(null);
    const [chunkSize, setChunkSize] = useState(1024);
    const [separator, setSeparator] = useState("\\n");
    const [showSettings, setShowSettings] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [documents, setDocuments] = useState([]);
    const [loadingDocs, setLoadingDocs] = useState(false);
    const [uploadStatus, setUploadStatus] = useState(null); // 'success', 'error'

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        setLoadingDocs(true);
        try {
            const res = await axios.get(`${API_BASE}/documents?limit=20`);
            setDocuments(res.data);
        } catch (e) {
            console.error("Failed to fetch docs", e);
        } finally {
            setLoadingDocs(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setUploadStatus(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setUploadStatus(null);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('chunk_size', chunkSize);
        formData.append('separator', separator.replace("\\n", "\n"));

        try {
            await axios.post(`${API_BASE}/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUploadStatus('success');
            setFile(null);
            fetchDocuments(); // refresh list
            setTimeout(() => setUploadStatus(null), 3000);
        } catch (e) {
            console.error(e);
            setUploadStatus('error');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-end border-b border-gray-200/60 pb-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">知识库管理</h1>
                    <p className="text-gray-500 mt-2 text-sm">上传文档并将其转换为向量，以便 AI 能够理解和检索。</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Upload Section - 4 Columns */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-xl border border-gray-200/60 shadow-sm p-6 sticky top-6">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
                                <Upload className="w-4 h-4" />
                            </div>
                            <h2 className="font-semibold text-gray-900">上传新文档</h2>
                        </div>

                        <div className="space-y-5">
                            {/* File Drop Area */}
                            <div className="group relative border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:bg-orange-50/30 hover:border-orange-200 transition-all cursor-pointer">
                                <input
                                    type="file"
                                    accept=".md,.txt"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                />
                                <div className="space-y-3">
                                    <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mx-auto group-hover:bg-white group-hover:scale-110 transition-all">
                                        {file ? <FileText className="w-5 h-5 text-orange-500" /> : <Upload className="w-5 h-5 text-gray-400" />}
                                    </div>
                                    <div className="text-sm">
                                        {file ? (
                                            <p className="font-medium text-gray-900 truncate px-4">{file.name}</p>
                                        ) : (
                                            <>
                                                <span className="font-medium text-orange-600">点击上传</span>
                                                <span className="text-gray-500"> 或拖拽文件到此处</span>
                                            </>
                                        )}
                                        <p className="text-xs text-gray-400 mt-1">支持 Markdown (.md) 或 纯文本 (.txt)</p>
                                    </div>
                                </div>
                            </div>

                            {/* Settings Toggle */}
                            <button
                                onClick={() => setShowSettings(!showSettings)}
                                className="flex items-center gap-2 text-xs font-medium text-gray-500 hover:text-gray-800 transition-colors"
                            >
                                <ChevronRight className={clsx("w-4 h-4 transition-transform", showSettings && "rotate-90")} />
                                高级设置 (High Level Settings)
                            </button>

                            {showSettings && (
                                <div className="space-y-4 bg-gray-50/50 p-4 rounded-lg border border-gray-100">
                                    <div>
                                        <label className="text-xs font-medium text-gray-500 block mb-1.5">分段长度 (Chunk Size)</label>
                                        <input
                                            type="number"
                                            value={chunkSize}
                                            onChange={(e) => setChunkSize(e.target.value)}
                                            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-500 block mb-1.5">分隔符 (Separator)</label>
                                        <input
                                            type="text"
                                            value={separator}
                                            onChange={(e) => setSeparator(e.target.value)}
                                            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                            placeholder="默认: \n"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Action Button */}
                            <button
                                onClick={handleUpload}
                                disabled={!file || uploading}
                                className="w-full bg-gray-900 text-white shadow-lg shadow-gray-900/10 py-2.5 px-4 rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                            >
                                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : "开始处理 (Process)"}
                            </button>

                            {uploadStatus === 'success' && (
                                <div className="flex items-center gap-2 text-green-600 text-sm bg-green-50 p-3 rounded-md border border-green-100">
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>上传成功！已存入向量库。</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* List Section - 8 Columns */}
                <div className="lg:col-span-8">
                    <div className="bg-white rounded-xl border border-gray-200/60 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                                <File className="w-4 h-4 text-gray-400" />
                                已嵌入文档 (Stored Embeddings)
                            </h2>
                            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full border border-gray-200">
                                Total: {documents.length}
                            </span>
                        </div>

                        <div className="flex-1 overflow-auto">
                            {loadingDocs ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-3">
                                    <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                                    <p className="text-sm">正在加载数据...</p>
                                </div>
                            ) : documents.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-3 p-12">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-2">
                                        <Database className="w-8 h-8 text-gray-300" />
                                    </div>
                                    <p className="text-sm font-medium text-gray-900">暂无数据</p>
                                    <p className="text-xs text-gray-500">请在左侧上传您的第一个文档</p>
                                </div>
                            ) : (
                                <div className="relative overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-gray-50/50 text-gray-500 font-medium">
                                            <tr>
                                                <th className="px-6 py-4 whitespace-nowrap w-24">ID</th>
                                                <th className="px-6 py-4 whitespace-nowrap w-48">文件名</th>
                                                <th className="px-6 py-4 whitespace-nowrap">内容片段预览</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {documents.map((doc) => (
                                                <tr key={doc.id} className="group hover:bg-orange-50/30 transition-colors">
                                                    <td className="px-6 py-4 font-mono text-xs text-gray-400 group-hover:text-orange-500 transition-colors">#{doc.id}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-6 h-6 rounded bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                                                                <FileText className="w-3 h-3" />
                                                            </div>
                                                            <span className="font-medium text-gray-700 truncate max-w-[150px]">{doc.metadata?.filename || 'Unknown'}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 max-w-lg">
                                                            {doc.text}
                                                        </p>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KnowledgeBase;
